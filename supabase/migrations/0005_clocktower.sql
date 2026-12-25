-- Private notebooks: each member reads and writes only their own, because the
-- notes say what they know and suspect during a game.
create table public.clocktower_notebooks (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 60),
  -- Shaped by parseNotebook() in src/games/clocktower/notebook.ts.
  data jsonb not null check (
    jsonb_typeof(data) = 'object' and octet_length(data::text) <= 500000
  ),
  -- Changes with every save; a save that expected another value is refused, so
  -- two open devices cannot silently overwrite each other.
  rev uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index clocktower_notebooks_owner on public.clocktower_notebooks (owner, updated_at desc);

alter table public.clocktower_notebooks enable row level security;

revoke all on public.clocktower_notebooks from anon, authenticated;
grant select, delete on public.clocktower_notebooks to authenticated;
grant insert (owner, title, data) on public.clocktower_notebooks to authenticated;
grant update (data, rev, updated_at) on public.clocktower_notebooks to authenticated;
grant select, insert, update, delete on public.clocktower_notebooks to service_role;

create policy "members read their own notebooks" on public.clocktower_notebooks
  for select to authenticated
  using (owner = (select auth.uid()) and (select public.is_member()));
create policy "members add their own notebooks" on public.clocktower_notebooks
  for insert to authenticated
  with check (owner = (select auth.uid()) and (select public.is_member()));
create policy "members change their own notebooks" on public.clocktower_notebooks
  for update to authenticated
  using (owner = (select auth.uid()) and (select public.is_member()))
  with check (owner = (select auth.uid()) and (select public.is_member()));
create policy "members delete their own notebooks" on public.clocktower_notebooks
  for delete to authenticated
  using (owner = (select auth.uid()) and (select public.is_member()));
