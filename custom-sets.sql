-- Wordwall-style custom word lists and question sets for Multiplayer Games
-- Run once in the Supabase SQL Editor (Project -> SQL Editor -> New Query).

create extension if not exists pgcrypto;

create table if not exists public.custom_game_sets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  owner_name text not null default '',
  game_type text not null check (
    game_type in (
      'hangman',
      'a-an-swipe',
      'penalty-shootout',
      'question-pickup',
      'snakes-ladders'
    )
  ),
  title text not null check (char_length(trim(title)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 240),
  items jsonb not null default '[]'::jsonb,
  is_public boolean not null default false,
  share_code text unique not null check (share_code ~ '^[A-Z0-9]{6,10}$'),
  plays integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists custom_game_sets_owner_idx
  on public.custom_game_sets (owner_id, game_type, updated_at desc);

create index if not exists custom_game_sets_public_idx
  on public.custom_game_sets (game_type, is_public, created_at desc)
  where is_public = true;

create index if not exists custom_game_sets_code_idx
  on public.custom_game_sets (share_code);

create or replace function public.custom_game_sets_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_custom_game_sets_updated_at on public.custom_game_sets;
create trigger trg_custom_game_sets_updated_at
  before update on public.custom_game_sets
  for each row execute function public.custom_game_sets_touch_updated_at();

-- Enable Row Level Security
alter table public.custom_game_sets enable row level security;

drop policy if exists "custom_sets_select_own_or_public" on public.custom_game_sets;
create policy "custom_sets_select_own_or_public"
  on public.custom_game_sets
  for select
  using (is_public = true or auth.uid() = owner_id);

drop policy if exists "custom_sets_insert_own" on public.custom_game_sets;
create policy "custom_sets_insert_own"
  on public.custom_game_sets
  for insert
  with check (auth.uid() = owner_id);

drop policy if exists "custom_sets_update_own" on public.custom_game_sets;
create policy "custom_sets_update_own"
  on public.custom_game_sets
  for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "custom_sets_delete_own" on public.custom_game_sets;
create policy "custom_sets_delete_own"
  on public.custom_game_sets
  for delete
  using (auth.uid() = owner_id);

-- Safe play counter (only increments public sets or sets owned by caller)
create or replace function public.increment_custom_set_plays(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.custom_game_sets
  set plays = plays + 1
  where id = p_id
    and (is_public = true or owner_id = auth.uid());
end;
$$;

grant usage on schema public to anon, authenticated;
grant select on public.custom_game_sets to anon, authenticated;
grant insert, update, delete on public.custom_game_sets to authenticated;
revoke all on function public.increment_custom_set_plays(uuid) from public;
grant execute on function public.increment_custom_set_plays(uuid) to anon, authenticated;
