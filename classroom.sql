-- =====================================================================
-- Teacher classroom: class codes, students, sessions, attendance,
-- stars and labels, notes, and student progress.
-- Run once in the Supabase SQL editor. Safe to re-run.
-- =====================================================================

-- ---------- tables ----------
create table if not exists public.classrooms (
  teacher_id uuid primary key references auth.users(id) on delete cascade,
  code text not null unique,
  created_at timestamptz default now()
);

-- Roster rows that the teacher manages (names). A row can be linked to a
-- registered student account (member_id) after that student joins with the code.
create table if not exists public.class_students (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  member_id uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);
create index if not exists class_students_teacher_idx on public.class_students (teacher_id);

-- Registered students who joined a teacher's class with the code
create table if not exists public.class_members (
  teacher_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (teacher_id, student_id)
);

create table if not exists public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  session_date date default current_date,
  created_at timestamptz default now()
);
create index if not exists class_sessions_teacher_idx on public.class_sessions (teacher_id);

create table if not exists public.class_attendance (
  session_id uuid not null references public.class_sessions(id) on delete cascade,
  student_id uuid not null references public.class_students(id) on delete cascade,
  teacher_id uuid not null references auth.users(id) on delete cascade,
  status text not null check (status in ('present', 'late', 'absent')),
  primary key (session_id, student_id)
);

create table if not exists public.class_stars (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references public.class_students(id) on delete cascade,
  session_id uuid references public.class_sessions(id) on delete set null,
  delta int not null check (delta between -10 and 10 and delta <> 0),
  label text,
  created_at timestamptz default now()
);
create index if not exists class_stars_teacher_idx on public.class_stars (teacher_id);

create table if not exists public.class_notes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users(id) on delete cascade,
  student_id uuid not null references public.class_students(id) on delete cascade,
  body text not null,
  created_at timestamptz default now()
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

-- Teacher: create the class code once, then return it
create or replace function public.ensure_classroom_code()
returns text
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  my_role text;
  existing text;
  candidate text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select role into my_role from public.profiles where id = me;
  if my_role is distinct from 'teacher' then raise exception 'Only teachers have a class code'; end if;

  select code into existing from public.classrooms where teacher_id = me;
  if existing is not null then return existing; end if;

  loop
    candidate := upper(substr(md5(random()::text || clock_timestamp()::text || me::text), 1, 6));
    begin
      insert into public.classrooms (teacher_id, code) values (me, candidate);
      return candidate;
    exception when unique_violation then
      -- try another code
    end;
  end loop;
end;
$$;

-- Student: join a class with the teacher's code
create or replace function public.join_classroom(p_code text)
returns json
language plpgsql
security definer set search_path = public
as $$
declare
  me uuid := auth.uid();
  t_id uuid;
  t_name text;
begin
  if me is null then raise exception 'Sign in first'; end if;
  select teacher_id into t_id from public.classrooms where code = upper(trim(p_code));
  if t_id is null then raise exception 'That code does not match any teacher.'; end if;
  if t_id = me then raise exception 'You cannot join your own class.'; end if;

  insert into public.class_members (teacher_id, student_id) values (t_id, me)
  on conflict (teacher_id, student_id) do nothing;

  select coalesce(display_name, username) into t_name from public.profiles where id = t_id;
  return json_build_object('ok', true, 'teacher_name', coalesce(t_name, 'your teacher'));
end;
$$;

-- Teacher: members who joined with the code (to link roster rows to accounts)
create or replace function public.class_members_for_teacher()
returns json
language sql
security definer set search_path = public
as $$
  select coalesce(json_agg(json_build_object('id', m.student_id, 'name', coalesce(p.display_name, p.username, 'Student'))
                           order by coalesce(p.display_name, p.username)), '[]'::json)
  from public.class_members m
  left join public.profiles p on p.id = m.student_id
  where m.teacher_id = auth.uid();
$$;

-- Student: own progress in every class they joined
create or replace function public.my_class_progress()
returns json
language sql
security definer set search_path = public
as $$
  with classes as (
    select m.teacher_id, coalesce(tp.display_name, tp.username, 'Your teacher') as teacher_name
    from public.class_members m
    left join public.profiles tp on tp.id = m.teacher_id
    where m.student_id = auth.uid()
  ),
  totals as (
    select s.id as student_id, s.teacher_id, coalesce(sum(st.delta), 0) as stars
    from public.class_students s
    left join public.class_stars st on st.student_id = s.id
    group by s.id, s.teacher_id
  ),
  ranked as (
    select t.*,
           1 + (select count(*) from totals o where o.teacher_id = t.teacher_id and o.stars > t.stars) as rank,
           (select count(*) from totals o where o.teacher_id = t.teacher_id) as of_total
    from totals t
  )
  select coalesce(json_agg(json_build_object(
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
      ), '[]'::json)
  )), '[]'::json)
  from classes c
  join public.class_students r_student on r_student.teacher_id = c.teacher_id and r_student.member_id = auth.uid()
  join ranked r on r.student_id = r_student.id;
$$;

-- Lets the security definer functions run for signed-in users only
revoke all on function public.ensure_classroom_code() from public, anon;
revoke all on function public.join_classroom(text) from public, anon;
revoke all on function public.class_members_for_teacher() from public, anon;
revoke all on function public.my_class_progress() from public, anon;
grant execute on function public.ensure_classroom_code() to authenticated;
grant execute on function public.join_classroom(text) to authenticated;
grant execute on function public.class_members_for_teacher() to authenticated;
grant execute on function public.my_class_progress() to authenticated;
