-- =====================================================================
-- Teacher Admin persistence (server-only via SUPABASE_SERVICE_ROLE_KEY)
-- Run in the Supabase SQL Editor. Safe to re-run.
--
-- Security model:
--   • Both tables enable RLS with NO policies for anon or authenticated.
--   • All privileges are revoked from public, anon, and authenticated.
--   • Only your backend server using SUPABASE_SERVICE_ROLE_KEY can read
--     or write these tables. Never expose the service_role key to clients.
-- =====================================================================

create table if not exists public.admin_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_sessions (
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists admin_sessions_expires_at_idx
  on public.admin_sessions (expires_at);

-- Enable Row Level Security with zero client policies (service_role bypasses RLS)
alter table public.admin_config enable row level security;
alter table public.admin_sessions enable row level security;

revoke all on table public.admin_config from public, anon, authenticated;
revoke all on table public.admin_sessions from public, anon, authenticated;
grant select, insert, update, delete on table public.admin_config to service_role;
grant select, insert, update, delete on table public.admin_sessions to service_role;
