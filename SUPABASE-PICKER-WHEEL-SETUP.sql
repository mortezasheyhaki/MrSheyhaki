-- =====================================================================
-- Picker Wheel — Cross-Device Sync (Supabase Table + Private Photo Bucket)
-- Run this ONE time in: Supabase Dashboard -> SQL Editor -> New query
-- Uses the existing Learning Arcade auth accounts (auth.users).
-- =====================================================================

create extension if not exists pgcrypto;

-- 1) Table storing each user's saved Picker Wheel lists (photos live in Storage)
create table if not exists public.picker_wheels (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 60),
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists picker_wheels_owner_idx
  on public.picker_wheels (owner_id, updated_at desc);

create or replace function public.picker_wheels_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_picker_wheels_updated_at on public.picker_wheels;
create trigger trg_picker_wheels_updated_at
  before update on public.picker_wheels
  for each row execute function public.picker_wheels_touch_updated_at();

-- Enable Row-Level Security (strictly private per account)
alter table public.picker_wheels enable row level security;

drop policy if exists "picker_wheels_select_own" on public.picker_wheels;
drop policy if exists "picker_wheels_insert_own" on public.picker_wheels;
drop policy if exists "picker_wheels_update_own" on public.picker_wheels;
drop policy if exists "picker_wheels_delete_own" on public.picker_wheels;

create policy "picker_wheels_select_own"
  on public.picker_wheels
  for select
  to authenticated
  using (auth.uid() = owner_id);

create policy "picker_wheels_insert_own"
  on public.picker_wheels
  for insert
  to authenticated
  with check (auth.uid() = owner_id);

create policy "picker_wheels_update_own"
  on public.picker_wheels
  for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "picker_wheels_delete_own"
  on public.picker_wheels
  for delete
  to authenticated
  using (auth.uid() = owner_id);

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.picker_wheels to authenticated;

-- 2) Private Storage bucket for wheel item photos (max 512 KB, WebP/JPEG/PNG)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'picker-wheel-photos',
  'picker-wheel-photos',
  false,
  524288,
  array['image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS: users can only read, upload, update, or delete inside their own <user_id>/ folder
drop policy if exists "pw_photos_select_own" on storage.objects;
drop policy if exists "pw_photos_insert_own" on storage.objects;
drop policy if exists "pw_photos_update_own" on storage.objects;
drop policy if exists "pw_photos_delete_own" on storage.objects;

create policy "pw_photos_select_own"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'picker-wheel-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "pw_photos_insert_own"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'picker-wheel-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "pw_photos_update_own"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'picker-wheel-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'picker-wheel-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "pw_photos_delete_own"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'picker-wheel-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
