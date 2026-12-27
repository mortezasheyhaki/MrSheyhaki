-- Unique Website Visitors tracking for Mr. Sheyhaki Admin Dashboard
-- Run once in your Supabase SQL Editor.
-- Counts distinct browsers/devices (hashed anonymous IDs only — never raw IPs or personal data).

create table if not exists public.site_visitors (
  visitor_key text primary key,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  visit_days integer not null default 1 check (visit_days >= 1),
  last_path text not null default '/'
);

create table if not exists public.site_visitor_days (
  day date not null default current_date,
  visitor_key text not null references public.site_visitors(visitor_key) on delete cascade,
  primary key (day, visitor_key)
);

create index if not exists site_visitor_days_day_idx
  on public.site_visitor_days (day desc);

create index if not exists site_visitors_last_seen_idx
  on public.site_visitors (last_seen_at desc);

-- Strict RLS: no anonymous reads or direct writes allowed.
-- All writes go through record_unique_visitor(), and reads go through get_unique_visitor_stats() (admin server only).
alter table public.site_visitors enable row level security;
alter table public.site_visitor_days enable row level security;

drop policy if exists "no_direct_read_visitors" on public.site_visitors;
drop policy if exists "no_direct_read_visitor_days" on public.site_visitor_days;

-- Record a single anonymous visitor check-in (returns nothing, safe for public callers).
create or replace function public.record_unique_visitor(
  p_visitor_key text,
  p_path text default '/'
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_key text := trim(coalesce(p_visitor_key, ''));
  v_path text := left(coalesce(nullif(trim(p_path), ''), '/'), 120);
begin
  -- Expect a server-hashed key like "v1:<64 hex chars>"
  if v_key !~ '^v1:[a-f0-9]{64}$' then
    return;
  end if;

  if left(v_path, 1) <> '/' then
    v_path := '/';
  end if;

  insert into public.site_visitors (visitor_key, first_seen_at, last_seen_at, visit_days, last_path)
  values (v_key, now(), now(), 1, v_path)
  on conflict (visitor_key) do nothing;

  insert into public.site_visitor_days (day, visitor_key)
  values (current_date, v_key)
  on conflict (day, visitor_key) do nothing;

  -- Compute exact distinct days from site_visitor_days (prevents double-counting on first visit)
  update public.site_visitors sv
  set
    last_seen_at = now(),
    last_path = v_path,
    visit_days = greatest(1, (
      select count(*)::integer
      from public.site_visitor_days d
      where d.visitor_key = v_key
    ))
  where sv.visitor_key = v_key;
end;
$$;

revoke all on function public.record_unique_visitor(text, text) from public;
grant execute on function public.record_unique_visitor(text, text) to anon, authenticated, service_role;

-- Admin-only aggregate stats (server-side service_role only).
create or replace function public.get_unique_visitor_stats()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total bigint;
  v_today bigint;
  v_7d bigint;
  v_30d bigint;
  v_returning bigint;
  v_daily jsonb;
begin
  select count(*) into v_total from public.site_visitors;
  select count(*) into v_returning from (
    select visitor_key
    from public.site_visitor_days
    group by visitor_key
    having count(*) >= 2
  ) r;
  select count(distinct visitor_key) into v_today from public.site_visitor_days where day = current_date;
  select count(distinct visitor_key) into v_7d from public.site_visitor_days where day >= current_date - 6;
  select count(distinct visitor_key) into v_30d from public.site_visitor_days where day >= current_date - 29;

  select coalesce(jsonb_agg(row_to_json(t) order by t.day), '[]'::jsonb)
  into v_daily
  from (
    select
      d.day::text as day,
      to_char(d.day, 'Dy') as label,
      count(v.visitor_key)::bigint as count
    from generate_series(current_date - 6, current_date, interval '1 day') as d(day)
    left join public.site_visitor_days v on v.day = d.day::date
    group by d.day
    order by d.day
  ) t;

  return jsonb_build_object(
    'totalUnique', v_total,
    'today', v_today,
    'last7d', v_7d,
    'last30d', v_30d,
    'returningVisitors', v_returning,
    'daily', v_daily
  );
end;
$$;

revoke all on function public.get_unique_visitor_stats() from public, anon, authenticated;
grant execute on function public.get_unique_visitor_stats() to service_role;

-- One-time repair for existing rows created before the visit_days fix:
update public.site_visitors sv
set visit_days = greatest(1, coalesce(d.cnt, 1))
from (
  select visitor_key, count(*)::integer as cnt
  from public.site_visitor_days
  group by visitor_key
) d
where sv.visitor_key = d.visitor_key
  and sv.visit_days <> greatest(1, coalesce(d.cnt, 1));
