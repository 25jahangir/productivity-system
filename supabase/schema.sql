-- Run this entire script in Supabase Dashboard > SQL Editor.
-- Every table is protected by Row Level Security. Never disable RLS.
create table if not exists public.tasks (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  task_date date not null,
  due_time time,
  category text not null default 'Other',
  priority text not null default 'medium',
  estimate integer not null default 0,
  status text not null default 'todo',
  notes text not null default '',
  recurring boolean not null default false,
  planned_start time,
  planned_end time,
  work_duration_minutes integer not null default 0,
  break_minutes integer not null default 0,
  schedule_mode text,
  schedule_blocks jsonb not null default '[]'::jsonb,
  goal_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.time_entries (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id text not null,
  entry_date date not null,
  start_at timestamptz,
  end_at timestamptz,
  duration_seconds integer not null default 0,
  source text not null default 'task-timer'
);
create table if not exists public.focus_sessions (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  session_date date not null,
  mode text not null,
  minutes integer not null,
  started_at timestamptz,
  completed_at timestamptz
);
create table if not exists public.goals (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  target numeric not null,
  current numeric not null default 0,
  unit text not null default 'steps',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  goal_details jsonb not null default '{}'::jsonb
);

-- Safe upgrades if these tables were created from an earlier starter schema.
alter table public.tasks add column if not exists planned_start time;
alter table public.tasks add column if not exists planned_end time;
alter table public.tasks add column if not exists work_duration_minutes integer not null default 0;
alter table public.tasks add column if not exists break_minutes integer not null default 0;
alter table public.tasks add column if not exists schedule_mode text;
alter table public.tasks add column if not exists schedule_blocks jsonb not null default '[]'::jsonb;
alter table public.tasks add column if not exists goal_id text;
alter table public.goals add column if not exists goal_details jsonb not null default '{}'::jsonb;
alter table public.goals add column if not exists updated_at timestamptz not null default now();

alter table public.tasks enable row level security;
alter table public.time_entries enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.goals enable row level security;

drop policy if exists "owners manage tasks" on public.tasks;
create policy "owners manage tasks" on public.tasks for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "owners manage time entries" on public.time_entries;
create policy "owners manage time entries" on public.time_entries for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "owners manage focus sessions" on public.focus_sessions;
create policy "owners manage focus sessions" on public.focus_sessions for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "owners manage goals" on public.goals;
create policy "owners manage goals" on public.goals for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create index if not exists tasks_user_date_idx on public.tasks(user_id, task_date);
create index if not exists time_entries_user_date_idx on public.time_entries(user_id, entry_date);
create index if not exists focus_sessions_user_date_idx on public.focus_sessions(user_id, session_date);


-- Realtime support: publish changes from these user-owned tables.
-- REPLICA IDENTITY FULL makes the previous row available for DELETE events.
alter table public.tasks replica identity full;
alter table public.time_entries replica identity full;
alter table public.focus_sessions replica identity full;
alter table public.goals replica identity full;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='tasks') then
    alter publication supabase_realtime add table public.tasks;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='time_entries') then
    alter publication supabase_realtime add table public.time_entries;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='focus_sessions') then
    alter publication supabase_realtime add table public.focus_sessions;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='goals') then
    alter publication supabase_realtime add table public.goals;
  end if;
end $$;
