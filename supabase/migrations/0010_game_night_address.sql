-- Where to go, for maps. The place stays as the short name people see first.
alter table public.game_nights
  add column address text check (char_length(address) between 1 and 200);
