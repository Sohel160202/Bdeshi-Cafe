-- Include qualifying completed visits from all recorded order history.
update rewards_private.program
set starts_at = '-infinity'::timestamptz
where singleton and starts_at <> '-infinity'::timestamptz;
