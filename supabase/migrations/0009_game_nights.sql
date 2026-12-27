-- Game nights. Only the server's secret key can write them, after checking for the admin.
create table public.game_nights (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  -- Where the night is, such as Europe/London: everyone sees the clock time there.
  time_zone text not null check (char_length(time_zone) between 1 and 60),
  place text not null check (char_length(place) between 1 and 80),
  note text check (char_length(note) between 1 and 200),
  created_at timestamptz not null default now()
);
create index game_nights_starts_at on public.game_nights (starts_at);

-- One answer per member per night. No row means no reply yet.
create table public.game_night_replies (
  night_id uuid not null references public.game_nights (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  answer text not null check (answer in ('yes', 'maybe', 'no')),
  updated_at timestamptz not null default now(),
  primary key (night_id, profile_id)
);
create index game_night_replies_profile on public.game_night_replies (profile_id);

alter table public.game_nights enable row level security;
alter table public.game_night_replies enable row level security;

revoke all on public.game_nights, public.game_night_replies from anon, authenticated;
grant select on public.game_nights to authenticated;
grant select, insert, update, delete on public.game_night_replies to authenticated;
grant select, insert, update, delete on public.game_nights, public.game_night_replies to service_role;

create policy "members read all game nights" on public.game_nights
  for select to authenticated using ((select public.is_member()));

create policy "members read all replies" on public.game_night_replies
  for select to authenticated using ((select public.is_member()));
create policy "members reply as themselves" on public.game_night_replies
  for insert to authenticated
  with check (profile_id = (select auth.uid()) and (select public.is_member()));
create policy "members change their own reply" on public.game_night_replies
  for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
create policy "members clear their own reply" on public.game_night_replies
  for delete to authenticated using (profile_id = (select auth.uid()));
