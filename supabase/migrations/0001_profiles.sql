-- A profile row is what makes someone a member. Only the server's secret key can
-- create one (after checking the invite code), so an auth account made directly
-- against Supabase gets no access to any data.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 30),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- security definer avoids recursive RLS when policies on profiles call it.
create function public.is_member() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()));
$$;

revoke all on function public.is_member() from public, anon;
grant execute on function public.is_member() to authenticated;

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

create policy "members read all profiles" on public.profiles
  for select to authenticated using ((select public.is_member()));

create policy "members edit their own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
