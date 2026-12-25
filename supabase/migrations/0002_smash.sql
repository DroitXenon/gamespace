-- One row per player. Fighter ids are checked against the roster by the server;
-- the database only enforces their shape.
create table public.smash_players (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  main text not null check (main ~ '^[a-z0-9_]{1,40}$'),
  secondaries text[] not null default '{}',
  updated_at timestamptz not null default now(),
  check (cardinality(secondaries) <= 4),
  check (array_position(secondaries, null) is null),
  check (not (main = any (secondaries)))
);

create table public.smash_guides (
  id uuid primary key default gen_random_uuid(),
  fighter text not null check (fighter ~ '^[a-z0-9_]{1,40}$'),
  title text not null check (char_length(title) between 1 and 80),
  url text not null check (url ~ '^https://' and char_length(url) <= 500),
  added_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index smash_guides_fighter on public.smash_guides (fighter, created_at desc);

alter table public.smash_players enable row level security;
alter table public.smash_guides enable row level security;

revoke all on public.smash_players, public.smash_guides from anon, authenticated;
grant select, insert, update on public.smash_players to authenticated;
grant select, insert, delete on public.smash_guides to authenticated;
grant select, insert, update, delete on public.smash_players, public.smash_guides to service_role;

create policy "members read all picks" on public.smash_players
  for select to authenticated using ((select public.is_member()));
create policy "members add their own picks" on public.smash_players
  for insert to authenticated
  with check (profile_id = (select auth.uid()) and (select public.is_member()));
create policy "members change their own picks" on public.smash_players
  for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));

create policy "members read all guides" on public.smash_guides
  for select to authenticated using ((select public.is_member()));
create policy "members add guides as themselves" on public.smash_guides
  for insert to authenticated
  with check (added_by = (select auth.uid()) and (select public.is_member()));
create policy "members remove their own guides" on public.smash_guides
  for delete to authenticated using (added_by = (select auth.uid()));
