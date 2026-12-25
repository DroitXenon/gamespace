-- What the admin can change without a deploy, one row per setting. A missing row
-- means the default, so the site works the same while this table is empty.
-- No policies: only the server's secret key can read or change it.
create table public.site_settings (
  key text primary key check (char_length(key) between 1 and 60),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select, insert, update, delete on public.site_settings to service_role;
