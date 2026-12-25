-- 0003 belongs to Avalon.
create table public.smash_combos (
  id uuid primary key default gen_random_uuid(),
  fighter text not null check (fighter ~ '^[a-z0-9_]{1,40}$'),
  inputs text not null check (char_length(inputs) between 1 and 120),
  percent text check (char_length(percent) between 1 and 20),
  note text check (char_length(note) between 1 and 200),
  url text check (url ~ '^https://' and char_length(url) <= 500),
  added_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index smash_combos_fighter on public.smash_combos (fighter, created_at desc);

-- One vote per member per pair. The pair is stored once, in byte order, with the
-- score seen from `fighter`: 2 is a big advantage, -2 a big disadvantage.
create table public.smash_matchups (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  fighter text not null check (fighter ~ '^[a-z0-9_]{1,40}$'),
  opponent text not null check (opponent ~ '^[a-z0-9_]{1,40}$'),
  score smallint not null check (score between -2 and 2),
  primary key (profile_id, fighter, opponent),
  check (fighter collate "C" < opponent collate "C")
);
create index smash_matchups_fighter on public.smash_matchups (fighter);
create index smash_matchups_opponent on public.smash_matchups (opponent);

alter table public.smash_combos enable row level security;
alter table public.smash_matchups enable row level security;

revoke all on public.smash_combos, public.smash_matchups from anon, authenticated;
grant select, insert, delete on public.smash_combos to authenticated;
grant select, insert, update, delete on public.smash_matchups to authenticated;
grant select, insert, update, delete on public.smash_combos, public.smash_matchups to service_role;

create policy "members read all combos" on public.smash_combos
  for select to authenticated using ((select public.is_member()));
create policy "members add combos as themselves" on public.smash_combos
  for insert to authenticated
  with check (added_by = (select auth.uid()) and (select public.is_member()));
create policy "members remove their own combos" on public.smash_combos
  for delete to authenticated using (added_by = (select auth.uid()));

create policy "members read all matchup votes" on public.smash_matchups
  for select to authenticated using ((select public.is_member()));
create policy "members add their own matchup votes" on public.smash_matchups
  for insert to authenticated
  with check (profile_id = (select auth.uid()) and (select public.is_member()));
create policy "members change their own matchup votes" on public.smash_matchups
  for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
create policy "members clear their own matchup votes" on public.smash_matchups
  for delete to authenticated using (profile_id = (select auth.uid()));
