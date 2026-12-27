-- Game nights. Only the server's secret key can write them, after checking for the admin.
-- Only guests can see a night or who else is invited.
create table public.game_nights (
  id uuid primary key default gen_random_uuid(),
  starts_at timestamptz not null,
  -- Where the night is, such as Europe/London: everyone sees the clock time there.
  time_zone text not null check (char_length(time_zone) between 1 and 60),
  place text not null check (char_length(place) between 1 and 80),
  note text check (char_length(note) between 1 and 200),
  -- Slugs from src/games/registry.ts, in the order they will be played.
  games text[] not null default '{}' check (cardinality(games) <= 20),
  created_at timestamptz not null default now()
);
create index game_nights_starts_at on public.game_nights (starts_at);

-- Who is invited, with their answer. Null means no reply yet.
create table public.game_night_guests (
  night_id uuid not null references public.game_nights (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  answer text check (answer in ('yes', 'maybe', 'no')),
  updated_at timestamptz not null default now(),
  primary key (night_id, profile_id)
);
create index game_night_guests_profile on public.game_night_guests (profile_id);

alter table public.game_nights enable row level security;
alter table public.game_night_guests enable row level security;

-- security definer avoids recursive RLS when the policy on guests calls it.
create function public.is_night_guest(night uuid) returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.game_night_guests
    where night_id = night and profile_id = (select auth.uid())
  );
$$;

revoke all on function public.is_night_guest(uuid) from public, anon;
grant execute on function public.is_night_guest(uuid) to authenticated;

revoke all on public.game_nights, public.game_night_guests from anon, authenticated;
grant select on public.game_nights, public.game_night_guests to authenticated;
-- Guests can change their answer, but not add or move anyone.
grant update (answer, updated_at) on public.game_night_guests to authenticated;
grant select, insert, update, delete on public.game_nights, public.game_night_guests to service_role;

create policy "guests read their game nights" on public.game_nights
  for select to authenticated using (public.is_night_guest(id));
create policy "guests read the guest list" on public.game_night_guests
  for select to authenticated using (public.is_night_guest(night_id));
create policy "guests change their own answer" on public.game_night_guests
  for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
