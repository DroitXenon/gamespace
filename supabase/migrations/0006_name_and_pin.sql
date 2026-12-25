-- Members log in by picking their name and entering a PIN, so names must be unique.
create unique index profiles_display_name_key on public.profiles (lower(display_name));

-- Path of the member's picture in the avatars bucket. Only the server writes it.
alter table public.profiles add column avatar text;

-- Public to read, because the login page shows pictures. With no storage policies,
-- only the server's secret key can write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 512000, array['image/jpeg']);

-- Six digits are easy to guess by machine, so guesses are counted here.
-- No policies: only the server's secret key can read or change it.
create table public.guess_limits (
  key text primary key,
  guesses int not null,
  resets_at timestamptz not null
);

alter table public.guess_limits enable row level security;
revoke all on public.guess_limits from anon, authenticated;
grant select, insert, update, delete on public.guess_limits to service_role;

-- Counts a guess before it is checked, so simultaneous guesses cannot slip through.
-- Returns 0 if the guess may go ahead, or the seconds to wait.
create function public.count_guess(guess_key text, max_guesses int, window_seconds int)
returns int
language sql security invoker set search_path = ''
as $$
  insert into public.guess_limits as g (key, guesses, resets_at)
  values (guess_key, 1, now() + make_interval(secs => window_seconds))
  on conflict (key) do update set
    guesses = case when g.resets_at <= now() then 1 else g.guesses + 1 end,
    resets_at = case when g.resets_at <= now() then excluded.resets_at else g.resets_at end
  returning case
    when guesses <= max_guesses then 0
    else greatest(1, ceil(extract(epoch from resets_at - now())))::int
  end;
$$;

revoke all on function public.count_guess(text, int, int) from public, anon, authenticated;
grant execute on function public.count_guess(text, int, int) to service_role;
