-- One emoji from each guest, beside their answer.
alter table public.game_night_guests
  add column emoji text check (char_length(emoji) between 1 and 40);
-- The policy from 0009 already limits a guest to their own row.
grant update (emoji) on public.game_night_guests to authenticated;
