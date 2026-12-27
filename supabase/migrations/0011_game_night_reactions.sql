-- One emoji and one short note from each guest, beside their answer.
alter table public.game_night_guests
  add column emoji text check (char_length(emoji) between 1 and 40),
  add column message text check (char_length(message) between 1 and 100);
-- The policy from 0009 already limits a guest to their own row.
grant update (emoji, message) on public.game_night_guests to authenticated;
