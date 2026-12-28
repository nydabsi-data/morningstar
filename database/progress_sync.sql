-- MORNING STAR — study history follows the account (run once in Supabase > SQL Editor).
-- One row per member; each member can only see and change their own row.
create table if not exists public.user_progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

drop policy if exists "own progress: read"   on public.user_progress;
drop policy if exists "own progress: add"    on public.user_progress;
drop policy if exists "own progress: change" on public.user_progress;

create policy "own progress: read"   on public.user_progress for select to authenticated using (user_id = auth.uid());
create policy "own progress: add"    on public.user_progress for insert to authenticated with check (user_id = auth.uid());
create policy "own progress: change" on public.user_progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke all on public.user_progress from anon;
grant select, insert, update on public.user_progress to authenticated;
