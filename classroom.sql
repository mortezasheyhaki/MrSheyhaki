-- =====================================================================
-- Teacher classroom: multiple classes (Class A, Class B, ...),
-- per-class join codes, students, sessions, attendance, stars & labels,
-- notes, and student progress.
-- Run in the Supabase SQL editor. Safe to re-run and migrates existing data.
-- =====================================================================

-- ---------- tables ----------
create table if not exists public.classrooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Class A',
  code text not null unique,
  created_at timestamptz default now()
);

-- Migrate existing single-classroom table to multi-class (preserving existing codes)
alter table public.classrooms add column if not exists id uuid default gen_random_uuid();
alter table public.classrooms add column if not exists name text default 'Class A';
update public.classrooms set id = gen_random_uuid() where id is null;
update public.classrooms set name = 'Class A' where name is null or trim(name) = '';
alter table public.classrooms alter column id set not null;
alter table public.classrooms alter column name set not null;

do $$
declare
  pk_name text;
  pk_cols text;
begin
  select c.conname, string_agg(a.attname, ',' order by u.ord)
  into pk_name, pk_cols
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  cross join lateral unnest(c.conkey) with ordinality as u(attnum, ord)
  join pg_attribute a on a.attrelid = t.oid and a.attnum = u.attnum
  where n.nspname = 'public' and t.relname = 'classrooms' and c.contype = 'p'
  group by c.conname;

  if pk_cols is distinct from 'id' then
    if pk_name is not null then
      execute format('alter table public.classrooms drop constraint %I', pk_name);
    end if;
    alter table public.classrooms add primary key (id);
  end if;
end $$;

create index if not exists classrooms_teacher_idx on public.classrooms (teacher_id);

-- Roster rows that the teacher manages (names). A row can be linked to a
-- registered student account (member_id) after that student joins with the code.
create table if not exists public.class_students (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  class_id uuid references public.classrooms(id) on delete cascade,
  name text not null,
  member_id uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
alter table public.class_students add column if not exists class_id uuid references public.classrooms(id) on delete cascade;
create index if not exists class_students_teacher_idx on public.class_students (teacher_id);
create index if not exists class_students_class_idx on public.class_students (class_id);

-- Registered students who joined a teacher's class with that class's code
create table if not exists public.class_members (
  class_id uuid references public.classrooms(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz default now()
);
alter table public.class_members add column if not exists class_id uuid references public.classrooms(id) on delete cascade;
create index if not exists class_members_class_idx on public.class_members (class_id);

create table if not exists public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  class_id uuid references public.classrooms(id) on delete cascade,
  title text not null,
  session_date date default current_date,
  created_at timestamptz default now()
);
alter table public.class_sessions add column if not exists class_id uuid references public.classrooms(id) on delete cascade;
create index if not exists class_sessions_teacher_idx on public.class_sessions (teacher_id);
create index if not exists class_sessions_class_idx on public.class_sessions (class_id);

create table if not exists public.class_attendance (
  session_id uuid not null references public.class_sessions(id) on delete cascade,
  student_id uuid not null references public.class_students(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  class_id uuid references public.classrooms(id) on delete cascade,
  status text not null check (status in ('present', 'late', 'absent')),
  primary key (session_id, student_id)
);
alter table public.class_attendance add column if not exists class_id uuid references public.classrooms(id) on delete cascade;
create index if not exists class_attendance_class_idx on public.class_attendance (class_id);

create table if not exists public.class_stars (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  class_id uuid references public.classrooms(id) on delete cascade,
  student_id uuid not null references public.class_students(id) on delete cascade,
  session_id uuid references public.class_sessions(id) on delete set null,
  delta int not null check (delta between -10 and 10 and delta <> 0),
  label text,
  created_at timestamptz default now()
);
alter table public.class_stars add column if not exists class_id uuid references public.classrooms(id) on delete cascade;
create index if not exists class_stars_teacher_idx on public.class_stars (teacher_id);
create index if not exists class_stars_class_idx on public.class_stars (class_id);

create table if not exists public.class_notes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  class_id uuid references public.classrooms(id) on delete cascade,
  student_id uuid not null references public.class_students(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
);
alter table public.class_notes add column if not exists class_id uuid references public.classrooms(id) on delete cascade;
create index if not exists class_notes_class_idx on public.class_notes (class_id);

-- ---------- backfill class_id for existing rows ----------
update public.class_students s
set class_id = (select c.id from public.classrooms c where c.teacher_id = s.teacher_id order by c.created_at asc limit 1)
where s.class_id is null;

update public.class_sessions s
set class_id = (select c.id from public.classrooms c where c.teacher_id = s.teacher_id order by c.created_at asc limit 1)
where s.class_id is null;

update public.class_attendance a
set class_id = coalesce(
  (select ss.class_id from public.class_sessions ss where ss.id = a.session_id),
  (select st.class_id from public.class_students st where st.id = a.student_id),
  (select c.id from public.classrooms c where c.teacher_id = a.teacher_id order by c.created_at asc limit 1)
)
where a.class_id is null;

update public.class_stars s
set class_id = coalesce(
  (select st.class_id from public.class_students st where st.id = s.student_id),
  (select c.id from public.classrooms c where c.teacher_id = s.teacher_id order by c.created_at asc limit 1)
)
where s.class_id is null;

update public.class_notes n
set class_id = coalesce(
  (select st.class_id from public.class_students st where st.id = n.student_id),
  (select c.id from public.classrooms c where c.teacher_id = n.teacher_id order by c.created_at asc limit 1)
)
where n.class_id is null;

update public.class_members m
set class_id = (select c.id from public.classrooms c where c.teacher_id = m.teacher_id order by c.created_at asc limit 1)
where m.class_id is null;

delete from public.class_members where class_id is null;

do $$
declare
  pk_name text;
  pk_cols text;
begin
  select c.conname, string_agg(a.attname, ',' order by u.ord)
  into pk_name, pk_cols
  from pg_constraint c
  join pg_class t on t.oid = c.conrelid
  join pg_namespace n on n.oid = t.relnamespace
  cross join lateral unnest(c.conkey) with ordinality as u(attnum, ord)
  join pg_attribute a on a.attrelid = t.oid and a.attnum = u.attnum
  where n.nspname = 'public' and t.relname = 'class_members' and c.contype = 'p'
  group by c.conname;

  if pk_cols is distinct from 'class_id,student_id' then
    if pk_name is not null then
      execute format('alter table public.class_members drop constraint %I', pk_name);
    end if;
    alter table public.class_members alter column class_id set not null;
    alter table public.class_members add primary key (class_id, student_id);
  end if;
end $$;

-- Ensure already-joined students also appear on the class roster
insert into public.class_students (teacher_id, class_id, name, member_id)
select
  m.teacher_id,
  m.class_id,
  left(coalesce(
    nullif(trim(p.display_name), ''),
    nullif(trim(p.username), ''),
    nullif(trim(u.raw_user_meta_data->>'display_name'), ''),
    nullif(trim(u.raw_user_meta_data->>'username'), ''),
    nullif(split_part(u.email, '@', 1), ''),
    'Student'
  ), 40),
  m.student_id
from public.class_members m
left join public.profiles p on p.id = m.student_id
left join auth.users u on u.id = m.student_id
where not exists (
  select 1 from public.class_students s
  where s.class_id = m.class_id and s.member_id = m.student_id
);

-- ---------- row level security ----------
alter table public.classrooms enable row level security;
alter table public.class_students enable row level security;
alter table public.class_members enable row level security;
alter table public.class_sessions enable row level security;
alter table public.class_attendance enable row level security;
alter table public.class_stars enable row level security;
alter table public.class_notes enable row level security;

-- Teachers manage only their own data
drop policy if exists "teacher owns classroom" on public.classrooms;
create policy "teacher owns classroom" on public.classrooms
  for all to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists "teacher owns students" on public.class_students;
create policy "teacher owns students" on public.class_students
  for all to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists "member reads own roster row" on public.class_students;
create policy "member reads own roster row" on public.class_students
  for select to authenticated using (member_id = auth.uid());

drop policy if exists "teacher sees members" on public.class_members;
create policy "teacher sees members" on public.class_members
  for select to authenticated using (teacher_id = auth.uid());

drop policy if exists "member sees own membership" on public.class_members;
create policy "member sees own membership" on public.class_members
  for select to authenticated using (student_id = auth.uid());

drop policy if exists "member can leave" on public.class_members;
create policy "member can leave" on public.class_members
  for delete to authenticated using (student_id = auth.uid());

drop policy if exists "teacher owns sessions" on public.class_sessions;
create policy "teacher owns sessions" on public.class_sessions
  for all to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists "teacher owns attendance" on public.class_attendance;
create policy "teacher owns attendance" on public.class_attendance
  for all to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists "teacher owns stars" on public.class_stars;
create policy "teacher owns stars" on public.class_stars
  for all to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

drop policy if exists "teacher owns notes" on public.class_notes;
create policy "teacher owns notes" on public.class_notes
  for all to authenticated using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());

-- ---------- functions ----------

create or replace function public._require_teacher()
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  my_role text;
  meta_role text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select role into my_role from public.profiles where id = me;
  if my_role is distinct from 'teacher' then
    select nullif(trim(coalesce(raw_user_meta_data->>'role', '')), '') into meta_role from auth.users where id = me;
    if meta_role = 'teacher' then
      update public.profiles set role = 'teacher' where id = me;
      my_role := 'teacher';
    end if;
  end if;
  if my_role is distinct from 'teacher' then raise exception 'Only teachers have a class code'; end if;
  return me;
end;
$$;

-- Teacher: ensure a default class exists, then return its join code
create or replace function public.ensure_classroom_code()
returns text
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := public._require_teacher();
  existing text;
  candidate text;
begin
  select code into existing from public.classrooms where teacher_id = me order by created_at asc limit 1;
  if existing is not null then return existing; end if;

  loop
    candidate := upper(substr(md5(random()::text || clock_timestamp()::text || me::text), 1, 6));
    begin
      insert into public.classrooms (teacher_id, name, code) values (me, 'Class A', candidate);
      return candidate;
    exception when unique_violation then
      -- try another code
    end;
  end loop;
end;
$$;

-- Teacher: ensure at least one class exists and return all classes for this teacher
create or replace function public.ensure_teacher_classes()
returns json
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := public._require_teacher();
  has_any boolean;
begin
  select exists(select 1 from public.classrooms where teacher_id = me) into has_any;
  if not has_any then
    perform public.ensure_classroom_code();
  end if;

  return (
    select coalesce(json_agg(json_build_object(
      'id', c.id,
      'name', c.name,
      'code', c.code,
      'created_at', c.created_at
    ) order by c.created_at asc), '[]'::json)
    from public.classrooms c
    where c.teacher_id = me
  );
end;
$$;

-- Teacher: create an additional class (e.g. Class B) with its own join code
create or replace function public.create_classroom(p_name text)
returns json
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := public._require_teacher();
  clean_name text := left(trim(coalesce(p_name, '')), 40);
  candidate text;
  new_row public.classrooms%rowtype;
begin
  if clean_name = '' then
    raise exception 'Give the class a name first.';
  end if;
  if exists(select 1 from public.classrooms where teacher_id = me and lower(trim(name)) = lower(clean_name)) then
    raise exception 'You already have a class named "%".', clean_name;
  end if;

  loop
    candidate := upper(substr(md5(random()::text || clock_timestamp()::text || me::text || clean_name), 1, 6));
    begin
      insert into public.classrooms (teacher_id, name, code)
      values (me, clean_name, candidate)
      returning * into new_row;

      return json_build_object(
        'id', new_row.id,
        'name', new_row.name,
        'code', new_row.code,
        'created_at', new_row.created_at
      );
    exception when unique_violation then
      -- try another code
    end;
  end loop;
end;
$$;

-- Student: join a specific class using its code
create or replace function public.join_classroom(p_code text)
returns json
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  c_id uuid;
  t_id uuid;
  c_name text;
  t_name text;
  s_name text;
  s_user text;
  match_student_id uuid;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select id, teacher_id, name into c_id, t_id, c_name
  from public.classrooms
  where code = upper(trim(p_code));

  if c_id is null then raise exception 'That code does not match any class.'; end if;
  if t_id = me then raise exception 'You cannot join your own class.'; end if;

  insert into public.class_members (class_id, teacher_id, student_id)
  values (c_id, t_id, me)
  on conflict (class_id, student_id) do nothing;

  select
    coalesce(
      nullif(trim(p.display_name), ''),
      nullif(trim(p.username), ''),
      nullif(trim(u.raw_user_meta_data->>'display_name'), ''),
      nullif(trim(u.raw_user_meta_data->>'username'), ''),
      nullif(split_part(u.email, '@', 1), ''),
      'Student'
    ),
    coalesce(nullif(trim(p.username), ''), nullif(trim(u.raw_user_meta_data->>'username'), ''), '')
  into s_name, s_user
  from auth.users u
  left join public.profiles p on p.id = u.id
  where u.id = me;

  s_name := coalesce(nullif(trim(s_name), ''), 'Student');

  if not exists (
    select 1 from public.class_students
    where class_id = c_id and member_id = me
  ) then
    select id into match_student_id
    from public.class_students
    where class_id = c_id
      and member_id is null
      and (
        lower(trim(name)) = lower(trim(s_name))
        or (s_user <> '' and lower(trim(name)) = lower(trim(s_user)))
      )
    order by created_at asc
    limit 1;

    if match_student_id is not null then
      update public.class_students set member_id = me where id = match_student_id;
    else
      insert into public.class_students (teacher_id, class_id, name, member_id)
      values (t_id, c_id, left(s_name, 40), me);
    end if;
  end if;

  select coalesce(nullif(trim(display_name), ''), nullif(trim(username), '')) into t_name from public.profiles where id = t_id;
  return json_build_object(
    'ok', true,
    'class_id', c_id,
    'class_name', coalesce(c_name, 'Class'),
    'teacher_name', coalesce(t_name, 'your teacher')
  );
end;
$$;

-- Teacher: members who joined a class with its code (to link roster rows to accounts)
drop function if exists public.class_members_for_teacher();
create or replace function public.class_members_for_teacher(p_class_id uuid default null)
returns json
language sql
security definer set search_path = public
as $$
  select coalesce(json_agg(json_build_object(
    'id', m.student_id,
    'class_id', m.class_id,
    'name', coalesce(
      nullif(trim(p.display_name), ''),
      nullif(trim(p.username), ''),
      nullif(trim(u.raw_user_meta_data->>'display_name'), ''),
      nullif(trim(u.raw_user_meta_data->>'username'), ''),
      nullif(split_part(u.email, '@', 1), ''),
      'Student'
    ),
    'username', coalesce(nullif(trim(p.username), ''), nullif(trim(u.raw_user_meta_data->>'username'), ''), ''),
    'joined_at', m.joined_at
  ) order by m.joined_at desc, coalesce(p.display_name, p.username, u.email)), '[]'::json)
  from public.class_members m
  left join public.profiles p on p.id = m.student_id
  left join auth.users u on u.id = m.student_id
  where m.teacher_id = auth.uid()
    and (p_class_id is null or m.class_id = p_class_id);
$$;

-- Student: own progress in every class they joined
create or replace function public.my_class_progress()
returns json
language sql
security definer set search_path = public
as $$
  with classes as (
    select m.class_id,
           coalesce(cl.name, 'Class') as class_name,
           m.teacher_id,
           coalesce(tp.display_name, tp.username, 'Your teacher') as teacher_name
    from public.class_members m
    left join public.classrooms cl on cl.id = m.class_id
    left join public.profiles tp on tp.id = m.teacher_id
    where m.student_id = auth.uid()
  ),
  totals as (
    select s.id as student_id, s.class_id, coalesce(sum(st.delta), 0) as stars
    from public.class_students s
    left join public.class_stars st on st.student_id = s.id
    group by s.id, s.class_id
  ),
  ranked as (
    select t.*,
           1 + (select count(*) from totals o where o.class_id = t.class_id and o.stars > t.stars) as rank,
           (select count(*) from totals o where o.class_id = t.class_id) as of_total
    from totals t
  )
  select coalesce(json_agg(json_build_object(
    'class_id', c.class_id,
    'class_name', c.class_name,
    'teacher_id', c.teacher_id,
    'teacher_name', c.teacher_name,
    'student_name', r_student.name,
    'stars', r.stars,
    'rank', r.rank,
    'of', r.of_total,
    'attendance', coalesce((
        select json_agg(json_build_object('title', ss.title, 'date', ss.session_date, 'status', a.status)
                        order by ss.session_date, ss.created_at)
        from public.class_attendance a
        join public.class_sessions ss on ss.id = a.session_id
        where a.student_id = r_student.id
      ), '[]'::json),
    'events', coalesce((
        select json_agg(json_build_object('delta', e.delta, 'label', e.label, 'date', e.created_at,
                                          'session', ss2.title)
                        order by e.created_at desc)
        from public.class_stars e
        left join public.class_sessions ss2 on ss2.id = e.session_id
        where e.student_id = r_student.id
      ), '[]'::json),
    'leaderboard', coalesce((
        select json_agg(json_build_object(
          'rank', lb.rank,
          'name', lb.name,
          'stars', lb.stars,
          'attendance', lb.att_pct,
          'is_me', lb.is_me
        ) order by lb.rank asc, lb.name asc)
        from (
          select
            rk.rank,
            st_row.name,
            rk.stars,
            (
              select case when count(*) = 0 then null
                else round(avg(case a2.status when 'present' then 100 when 'late' then 50 else 0 end))::int
              end
              from public.class_attendance a2
              where a2.student_id = st_row.id
            ) as att_pct,
            (st_row.member_id = auth.uid()) as is_me
          from ranked rk
          join public.class_students st_row on st_row.id = rk.student_id
          where rk.class_id = c.class_id
        ) lb
      ), '[]'::json)
  )), '[]'::json)
  from classes c
  join public.class_students r_student on r_student.class_id = c.class_id and r_student.member_id = auth.uid()
  join ranked r on r.student_id = r_student.id;
$$;

-- Teacher: rotate a class's 6-character join code
create or replace function public.regenerate_classroom_code(p_class_id uuid)
returns json
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := public._require_teacher();
  target_id uuid;
  candidate text;
begin
  select id into target_id
  from public.classrooms
  where id = p_class_id and teacher_id = me;

  if target_id is null then
    raise exception 'Class not found or access denied.';
  end if;

  loop
    candidate := upper(substr(md5(random()::text || clock_timestamp()::text || me::text || target_id::text), 1, 6));
    begin
      update public.classrooms
      set code = candidate
      where id = target_id and teacher_id = me;
      return json_build_object('ok', true, 'id', target_id, 'code', candidate);
    exception when unique_violation then
      -- retry with another random code
    end;
  end loop;
end;
$$;

-- Teacher: remove a joined student membership (and unlink from roster row)
create or replace function public.teacher_remove_class_member(p_class_id uuid, p_student_id uuid)
returns json
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := public._require_teacher();
begin
  if not exists (select 1 from public.classrooms where id = p_class_id and teacher_id = me) then
    raise exception 'Class not found or access denied.';
  end if;

  update public.class_students
  set member_id = null
  where class_id = p_class_id and teacher_id = me and member_id = p_student_id;

  delete from public.class_members
  where class_id = p_class_id and teacher_id = me and student_id = p_student_id;

  return json_build_object('ok', true);
end;
$$;

-- Teacher: live Learning Arcade progress summary for linked students in a class
-- Returns only safe learning metrics (no emails or private auth fields).
create or replace function public.teacher_class_student_progress(p_class_id uuid default null)
returns json
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := public._require_teacher();
  has_gp boolean;
begin
  if p_class_id is not null and not exists (
    select 1 from public.classrooms where id = p_class_id and teacher_id = me
  ) then
    raise exception 'Class not found or access denied.';
  end if;

  select to_regclass('public.game_progress') is not null into has_gp;

  if not has_gp then
    return '[]'::json;
  end if;

  return coalesce((
    select json_agg(json_build_object(
      'roster_id', s.id,
      'member_id', s.member_id,
      'name', s.name,
      'username', coalesce(nullif(trim(p.username), ''), ''),
      'display_name', coalesce(nullif(trim(p.display_name), ''), s.name),
      'arcade_stars', coalesce(agg.arcade_stars, 0),
      'games_completed', coalesce(agg.games_completed, 0),
      'games_played', coalesce(agg.games_played, 0),
      'total_plays', coalesce(agg.total_plays, 0),
      'avg_accuracy', agg.avg_accuracy,
      'last_active_at', agg.last_active_at,
      'recent_games', coalesce((
        select json_agg(json_build_object(
          'game_id', g.game_id,
          'game_name', coalesce(nullif(trim(g.game_name), ''), g.game_id),
          'category', g.category,
          'stars', coalesce(g.stars, 0),
          'best_score', coalesce(g.best_score, 0),
          'max_score', coalesce(g.max_score, 0),
          'best_accuracy', coalesce(g.best_accuracy, 0),
          'plays', coalesce(g.plays, 0),
          'completed', coalesce(g.completed, false),
          'last_at', g.last_at
        ) order by g.last_at desc nulls last)
        from (
          select *
          from public.game_progress gp2
          where gp2.user_id = s.member_id
          order by gp2.last_at desc nulls last
          limit 8
        ) g
      ), '[]'::json)
    ) order by coalesce(agg.arcade_stars, 0) desc, s.name asc)
    from public.class_students s
    left join public.profiles p on p.id = s.member_id
    left join lateral (
      select
        sum(coalesce(gp.stars, 0))::int as arcade_stars,
        count(*) filter (where gp.completed = true or coalesce(gp.stars, 0) > 0)::int as games_completed,
        count(*)::int as games_played,
        sum(coalesce(gp.plays, 0))::int as total_plays,
        case when count(*) filter (where gp.best_accuracy is not null and gp.best_accuracy > 0) > 0
          then round(avg(gp.best_accuracy) filter (where gp.best_accuracy is not null and gp.best_accuracy > 0))::int
          else null
        end as avg_accuracy,
        max(gp.last_at) as last_active_at
      from public.game_progress gp
      where gp.user_id = s.member_id
    ) agg on true
    where s.teacher_id = me
      and s.member_id is not null
      and (p_class_id is null or s.class_id = p_class_id)
  ), '[]'::json);
end;
$$;

-- Function & table permissions
revoke all on function public._require_teacher() from public, anon, authenticated;
revoke all on function public.ensure_classroom_code() from public, anon;
revoke all on function public.ensure_teacher_classes() from public, anon;
revoke all on function public.create_classroom(text) from public, anon;
revoke all on function public.join_classroom(text) from public, anon;
revoke all on function public.class_members_for_teacher(uuid) from public, anon;
revoke all on function public.my_class_progress() from public, anon;
revoke all on function public.regenerate_classroom_code(uuid) from public, anon;
revoke all on function public.teacher_remove_class_member(uuid, uuid) from public, anon;
revoke all on function public.teacher_class_student_progress(uuid) from public, anon;

grant execute on function public.ensure_classroom_code() to authenticated;
grant execute on function public.ensure_teacher_classes() to authenticated;
grant execute on function public.create_classroom(text) to authenticated;
grant execute on function public.join_classroom(text) to authenticated;
grant execute on function public.class_members_for_teacher(uuid) to authenticated;
grant execute on function public.my_class_progress() to authenticated;
grant execute on function public.regenerate_classroom_code(uuid) to authenticated;
grant execute on function public.teacher_remove_class_member(uuid, uuid) to authenticated;
grant execute on function public.teacher_class_student_progress(uuid) to authenticated;

grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.classrooms,
  public.class_students,
  public.class_members,
  public.class_sessions,
  public.class_attendance,
  public.class_stars,
  public.class_notes
to authenticated;
