-- Habit Journal — initial schema
-- Two clean tables that export beautifully to CSV.
--
-- habits.csv:  one row per habit you track
-- entries.csv: one row per (habit, day) you've marked
--
-- Run this in Supabase: Dashboard → SQL Editor → New query → paste → Run

create extension if not exists "pgcrypto";

-- ============================================================
-- habits: the things you're tracking
-- ============================================================
create table if not exists public.habits (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  emoji       text not null default '✨',
  color       text not null default '#F58A6E',  -- hex, used in UI
  sort_order  integer not null default 0,
  created_at  date not null default current_date,
  archived    boolean not null default false
);

-- ============================================================
-- entries: one row per habit per day you logged
-- ============================================================
create table if not exists public.entries (
  id          uuid primary key default gen_random_uuid(),
  habit_id    uuid not null references public.habits(id) on delete cascade,
  date        date not null,
  completed   boolean not null default true,
  notes       text,
  updated_at  timestamptz not null default now(),
  unique (habit_id, date)
);

create index if not exists entries_habit_date_idx
  on public.entries (habit_id, date desc);

-- Keep updated_at fresh on edits
create or replace function public.touch_entry()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists entries_touch on public.entries;
create trigger entries_touch
  before update on public.entries
  for each row execute function public.touch_entry();

-- ============================================================
-- Row Level Security
-- Single-user app: anyone with a valid session can read/write.
-- The ALLOWED_EMAIL env var on the app side controls who can log in.
-- ============================================================
alter table public.habits  enable row level security;
alter table public.entries enable row level security;

drop policy if exists "auth read habits"   on public.habits;
drop policy if exists "auth write habits"  on public.habits;
drop policy if exists "auth read entries"  on public.entries;
drop policy if exists "auth write entries" on public.entries;

create policy "auth read habits"
  on public.habits for select
  using (auth.uid() is not null);

create policy "auth write habits"
  on public.habits for all
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "auth read entries"
  on public.entries for select
  using (auth.uid() is not null);

create policy "auth write entries"
  on public.entries for all
  using (auth.uid() is not null)
  with check (auth.uid() is not null);
