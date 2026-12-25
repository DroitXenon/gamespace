-- One row per game. The state holds every player's secret role, so members get
-- no access at all, not even through is_member(). The server reads it with the
-- secret key and sends each player only what that player may see.
create table public.avalon_games (
  id uuid primary key default gen_random_uuid(),
  state jsonb not null,
  -- Goes up with every move; a write that expected an older version is retried.
  version integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index avalon_games_updated on public.avalon_games (updated_at desc);

alter table public.avalon_games enable row level security;

revoke all on public.avalon_games from anon, authenticated;
grant select, insert, update, delete on public.avalon_games to service_role;
