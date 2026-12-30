-- Private recovery Gmail mapping for Learning Arcade players (Supabase only).
-- Zero public read/write policies: ONLY the backend server using
-- SUPABASE_SERVICE_ROLE_KEY can read or modify this table.
-- Player Gmail addresses are NEVER exposed on public.profiles or leaderboards.

create table if not exists public.player_recovery_emails (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  username text,
  verified_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists player_recovery_emails_email_uidx
  on public.player_recovery_emails (lower(email));

alter table public.player_recovery_emails enable row level security;

-- Lock down all direct browser access (anon & authenticated).
revoke all on table public.player_recovery_emails from anon, authenticated;
grant select, insert, update, delete on table public.player_recovery_emails to service_role;
