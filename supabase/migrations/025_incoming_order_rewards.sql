create function public.counter_ready_reward_orders()
returns bigint[]
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or coalesce(public.current_staff_role()::text, '') not in ('counter', 'manager', 'admin') then
    raise exception 'Only active counter staff can check incoming rewards.' using errcode = '42501';
  end if;

  return array(
    select orders.order_number::bigint
    from public.orders as orders
    where orders.status = 'new' and orders.customer_phone is not null
      and not exists (select 1 from rewards_private.redemptions as r where r.order_id = orders.id)
      and public.coffee_reward_progress(rewards_private.local_mobile(orders.customer_phone)) = 9
  );
end;
$$;

create function public.counter_coffee_reward(target_number bigint, target_menu_item uuid default null)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  status_result jsonb;
  selected_order uuid;
  coffee public.menu_items%rowtype;
  coffee_line uuid;
begin
  if auth.uid() is null or coalesce(public.current_staff_role()::text, '') not in ('counter', 'manager', 'admin') then
    raise exception 'Only active counter staff can redeem incoming rewards.' using errcode = '42501';
  end if;

  if target_menu_item is not null then
    select id into selected_order from public.orders where order_number = target_number and status = 'new' for update;
    if not found then
      raise exception 'Enter an active order number.';
    end if;
  end if;

  status_result := public.staff_coffee_reward(target_number);
  if target_menu_item is null then
    if (status_result->>'redeemed')::boolean or (status_result->>'stamps')::int < 9 then
      return status_result;
    end if;
    return status_result || jsonb_build_object('menu', (
      select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name) order by m.category, m.name), '[]'::jsonb)
      from public.menu_items as m
      where m.available and m.station = 'drinks' and m.price > 0
        and rewards_private.qualifying_coffee(m.category, m.name)
    ));
  end if;

  if (status_result->>'redeemed')::boolean then
    raise exception 'A coffee reward was already redeemed on this order.';
  end if;
  if (status_result->>'stamps')::int < 9 then
    raise exception 'This customer does not have nine stamps available.';
  end if;

  select * into coffee from public.menu_items as m
  where m.id = target_menu_item and m.available and m.station = 'drinks' and m.price > 0
    and rewards_private.qualifying_coffee(m.category, m.name);
  if not found then
    raise exception 'This hot coffee is no longer available for redemption.';
  end if;

  -- The existing redemption routine applies the discount and records the
  -- redemption in this transaction. A failure also rolls back this insert.
  insert into public.order_items (order_id, menu_item_id, item_name, unit_price, quantity, station)
  values (selected_order, coffee.id, coffee.name, coffee.price, 1, coffee.station)
  returning id into coffee_line;

  return public.staff_coffee_reward(target_number, coffee_line);
end;
$$;

revoke all on function public.counter_ready_reward_orders() from public, anon, authenticated;
grant execute on function public.counter_ready_reward_orders() to authenticated;
revoke all on function public.counter_coffee_reward(bigint, uuid) from public, anon, authenticated;
grant execute on function public.counter_coffee_reward(bigint, uuid) to authenticated;
