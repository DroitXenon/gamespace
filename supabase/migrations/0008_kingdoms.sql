-- One row per game of War of the Three Kingdoms. While heroes are being picked the
-- state holds picks nobody else may see, so members get no access at all, not even
-- through is_member(). The server reads it with the secret key.
create table public.kingdoms_games (
  id uuid primary key default gen_random_uuid(),
  state jsonb not null,
  -- Goes up with every move; a write that expected an older version is retried.
  version integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Only one game can be open at a time; finished ones are kept.
create unique index kingdoms_games_one_open on public.kingdoms_games ((true))
  where state ->> 'phase' <> 'done';

alter table public.kingdoms_games enable row level security;

revoke all on public.kingdoms_games from anon, authenticated;
grant select, insert, update, delete on public.kingdoms_games to service_role;
