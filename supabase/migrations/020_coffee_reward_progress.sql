create schema if not exists rewards_private;
revoke all on schema rewards_private from public, anon, authenticated;

create table if not exists rewards_private.program (
  singleton boolean primary key default true check (singleton),
  starts_at timestamptz not null default now()
);
alter table rewards_private.program enable row level security;
insert into rewards_private.program (singleton) values (true) on conflict do nothing;

-- Match both local and international forms without modifying existing orders.
create or replace function rewards_private.local_mobile(value text)
returns text
language sql immutable strict
set search_path = ''
as $$
  select regexp_replace(
    regexp_replace(translate(value, '০১২৩৪৫৬৭৮৯', '0123456789'), '[^0-9]', '', 'g'),
    '^(00)?880', '0'
  );
$$;

create index if not exists orders_rewards_mobile_idx
on public.orders (rewards_private.local_mobile(customer_phone), created_at)
where customer_phone is not null and status in ('served', 'paid');

-- This public lookup intentionally returns only a capped count. It cannot read
-- customer records or distinguish an unknown number from a zero-stamp card.
create or replace function public.coffee_reward_progress(mobile text)
returns integer
language sql stable security definer
set search_path = ''
as $$
  select least(9, coalesce(sum(items.quantity), 0))::integer
  from public.orders as orders
  join public.order_items as items on items.order_id = orders.id
  join public.menu_items as menu on menu.id = items.menu_item_id
  join rewards_private.program as program on orders.created_at >= program.starts_at
  where mobile ~ '^01[3-9][0-9]{8}$'
    and orders.customer_phone is not null
    and rewards_private.local_mobile(orders.customer_phone) = mobile
    and orders.status in ('served', 'paid')
    and items.adjustment_status = 'none'
    and items.unit_price > 0
    and items.station = 'drinks'
    and lower(menu.category) in ('classic coffee', 'flavour coffee', 'cold coffee', 'iced freddos', 'coffee')
    and items.item_name not ilike '%matcha%';
$$;

revoke all on function public.coffee_reward_progress(text) from public, anon, authenticated;
grant execute on function public.coffee_reward_progress(text) to anon, authenticated;
