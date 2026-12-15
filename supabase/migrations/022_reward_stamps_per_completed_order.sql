-- A completed, non-empty order with a paid item counts as one visit.
create or replace function rewards_private.available_coffee_stamps(mobile text)
returns bigint
language sql stable
set search_path = ''
as $$
  select greatest(0, (
    select count(*)
    from public.orders as orders
    join rewards_private.program as program on orders.created_at >= program.starts_at
    where orders.customer_phone is not null
      and rewards_private.local_mobile(orders.customer_phone) = mobile
      and orders.status in ('served', 'paid')
      and exists (
        select 1 from public.order_items as items
        where items.order_id = orders.id
          and items.adjustment_status = 'none'
          and items.quantity > 0
          and items.unit_price > 0
      )
  ) - 9 * (select count(*) from rewards_private.redemptions as r where r.mobile = $1));
$$;
