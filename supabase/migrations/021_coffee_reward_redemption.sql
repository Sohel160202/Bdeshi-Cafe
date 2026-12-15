create table rewards_private.redemptions (
  order_id uuid primary key,
  order_item_id uuid not null,
  mobile text not null,
  redeemed_by uuid not null,
  original_unit_price numeric not null,
  redeemed_at timestamptz not null default now()
);
alter table rewards_private.redemptions enable row level security;
create index on rewards_private.redemptions (mobile);

create function rewards_private.qualifying_coffee(category text, item_name text)
returns boolean
language sql immutable strict
set search_path = ''
as $$
  select lower(category) in ('classic coffee', 'flavour coffee', 'cold coffee', 'iced freddos', 'coffee')
    and item_name not ilike '%matcha%';
$$;

create function rewards_private.available_coffee_stamps(mobile text)
returns bigint
language sql stable
set search_path = ''
as $$
  select greatest(0, (
    select coalesce(sum(items.quantity), 0)
    from public.orders as orders
    join public.order_items as items on items.order_id = orders.id
    join public.menu_items as menu on menu.id = items.menu_item_id
    join rewards_private.program as program on orders.created_at >= program.starts_at
    where orders.customer_phone is not null
      and rewards_private.local_mobile(orders.customer_phone) = mobile
      and orders.status in ('served', 'paid')
      and items.adjustment_status = 'none'
      and items.unit_price > 0
      and items.station = 'drinks'
      and rewards_private.qualifying_coffee(menu.category, items.item_name)
  ) - 9 * (select count(*) from rewards_private.redemptions as r where r.mobile = $1));
$$;

create or replace function public.coffee_reward_progress(mobile text)
returns integer
language sql stable security definer
set search_path = ''
as $$
  select case when mobile ~ '^01[3-9][0-9]{8}$'
    then least(9, rewards_private.available_coffee_stamps(mobile))::integer
    else 0 end;
$$;

create function public.staff_coffee_reward(target_number bigint, target_item uuid default null)
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public
as $$
declare
  order_row public.orders%rowtype;
  coffee public.order_items%rowtype;
  reward_item_id uuid;
  customer_mobile text;
  stamps integer;
  options jsonb;
  actor uuid := auth.uid();
begin
  if actor is null or coalesce(public.current_staff_role()::text, '') not in ('server', 'counter', 'manager', 'admin') then
    raise exception 'Only active staff can redeem coffee rewards.' using errcode = '42501';
  end if;

  if target_item is null then
    select * into order_row from public.orders where order_number = target_number;
  else
    select * into order_row from public.orders where order_number = target_number for update;
  end if;

  if not found or order_row.status <> 'new' then
    raise exception 'Enter an active order number.';
  end if;

  customer_mobile := rewards_private.local_mobile(order_row.customer_phone);
  if customer_mobile is null or customer_mobile !~ '^01[3-9][0-9]{8}$' then
    raise exception 'This order needs a valid customer mobile number.';
  end if;

  if target_item is not null then
    perform pg_advisory_xact_lock(hashtextextended(customer_mobile, 20261215));
  end if;

  stamps := public.coffee_reward_progress(customer_mobile);

  if exists (select 1 from rewards_private.redemptions where order_id = order_row.id) then
    if target_item is not null then
      raise exception 'A coffee reward was already redeemed on this order.';
    end if;
    return jsonb_build_object('stamps', stamps, 'redeemed', true, 'items', '[]'::jsonb);
  end if;

  if target_item is null then
    select coalesce(jsonb_agg(jsonb_build_object('id', item.id, 'name', item.item_name, 'price', item.unit_price) order by item.item_name, item.id), '[]'::jsonb)
      into options
    from public.order_items as item
    join public.menu_items as menu on menu.id = item.menu_item_id
    where item.order_id = order_row.id and item.adjustment_status = 'none' and item.unit_price > 0
      and item.station = 'drinks' and rewards_private.qualifying_coffee(menu.category, item.item_name);
    return jsonb_build_object('stamps', stamps, 'redeemed', false, 'items', options);
  end if;

  if stamps < 9 then
    raise exception 'This customer does not have nine stamps available.';
  end if;

  select item.* into coffee
  from public.order_items as item
  join public.menu_items as menu on menu.id = item.menu_item_id
  where item.id = target_item and item.order_id = order_row.id
    and item.adjustment_status = 'none' and item.unit_price > 0
    and item.station = 'drinks' and rewards_private.qualifying_coffee(menu.category, item.item_name)
  for update of item;

  if not found then
    raise exception 'This coffee is no longer eligible. Look up the order again.';
  end if;

  -- Insert first so the existing empty-order trigger always sees a valid line.
  insert into public.order_items (order_id, menu_item_id, item_name, unit_price, quantity, station, note, served)
  values (coffee.order_id, coffee.menu_item_id, coffee.item_name, 0, 1, coffee.station, coffee.note, coffee.served)
  returning id into reward_item_id;
  if coffee.quantity = 1 then
    delete from public.order_items where id = coffee.id;
  else
    update public.order_items set quantity = quantity - 1 where id = coffee.id;
  end if;

  insert into rewards_private.redemptions (order_id, order_item_id, mobile, redeemed_by, original_unit_price)
  values (order_row.id, reward_item_id, customer_mobile, actor, coffee.unit_price);

  return jsonb_build_object('stamps', public.coffee_reward_progress(customer_mobile), 'redeemed', true, 'items', '[]'::jsonb);
end;
$$;

revoke all on function public.staff_coffee_reward(bigint, uuid) from public, anon, authenticated;
grant execute on function public.staff_coffee_reward(bigint, uuid) to authenticated;
