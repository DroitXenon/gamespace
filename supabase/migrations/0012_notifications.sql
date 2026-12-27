-- What the admin is told about: answers to game nights, logins and changed PINs.
-- No policies: only the server's secret key can read or change it.
create table public.notifications (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('reply', 'login', 'pin')),
  -- The member who did it.
  profile_id uuid not null references public.profiles (id) on delete cascade,
  -- Only for a reply. A null answer means they took theirs back.
  night_id uuid references public.game_nights (id) on delete cascade,
  answer text check (answer in ('yes', 'maybe', 'no')),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  check ((kind = 'reply') = (night_id is not null)),
  check (kind = 'reply' or answer is null)
);
create index notifications_unread on public.notifications (id) where read_at is null;
create index notifications_profile on public.notifications (profile_id);
create index notifications_night on public.notifications (night_id);

alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select, insert, update, delete on public.notifications to service_role;
