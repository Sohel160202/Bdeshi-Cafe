-- A free coffee reward can be redeemed only on hot coffee.
create or replace function rewards_private.qualifying_coffee(category text, item_name text)
returns boolean
language sql immutable strict
set search_path = ''
as $$
  select lower(category) in ('classic coffee', 'flavour coffee')
    and item_name not ilike '%matcha%'
    and item_name not ilike '%affogato%';
$$;
