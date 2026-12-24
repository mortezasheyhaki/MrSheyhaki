-- =====================================================================
-- MrSheyhaki ExamLab — Supabase PostgreSQL Schema (multi-teacher ready)
-- Run this entire script in the Supabase SQL Editor. Safe to re-run.
--
-- Security model:
--   • Every ExamLab table enables Row Level Security (RLS) with ZERO
--     policies for anon or authenticated roles.
--   • All privileges are revoked from public, anon, and authenticated.
--   • Only your Express backend (server.js) using SUPABASE_SERVICE_ROLE_KEY
--     can read or write these tables, strictly behind Owner/Teacher auth.
--   • Never expose SUPABASE_SERVICE_ROLE_KEY to browsers or client JS.
-- =====================================================================

-- ── 0. Teacher Accounts & Sessions (Owner manages via /examlab/ Teachers tab)
create table if not exists public.examlab_teachers (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  name text not null check (char_length(name) between 1 and 120),
  email text not null unique check (char_length(email) between 3 and 200),
  password_salt text not null,
  password_hash text not null,
  role text not null default 'teacher' check (role = 'teacher'),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists examlab_teachers_email_idx
  on public.examlab_teachers (lower(email));

create table if not exists public.examlab_teacher_sessions (
  token_hash text primary key,
  teacher_id text not null references public.examlab_teachers (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index if not exists examlab_teacher_sessions_teacher_idx
  on public.examlab_teacher_sessions (teacher_id);

-- ── 1. Classes ───────────────────────────────────────────────────────
create table if not exists public.examlab_classes (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  owner_id text not null default 'admin' check (char_length(owner_id) between 1 and 128),
  name text not null check (char_length(name) between 1 and 120),
  level text not null default '' check (char_length(level) <= 60),
  schedule text not null default '' check (char_length(schedule) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.examlab_classes
  add column if not exists owner_id text not null default 'admin';

create index if not exists examlab_classes_owner_id_idx
  on public.examlab_classes (owner_id);

-- ── 2. Students ──────────────────────────────────────────────────────
create table if not exists public.examlab_students (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  owner_id text not null default 'admin' check (char_length(owner_id) between 1 and 128),
  name text not null check (char_length(name) between 1 and 120),
  student_code text not null default '' check (char_length(student_code) <= 40),
  class_id text references public.examlab_classes (id) on delete set null,
  email text not null default '' check (char_length(email) <= 200),
  notes text not null default '' check (char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.examlab_students
  add column if not exists owner_id text not null default 'admin';

create index if not exists examlab_students_class_id_idx
  on public.examlab_students (class_id);
create index if not exists examlab_students_owner_id_idx
  on public.examlab_students (owner_id);

-- ── 3. Exams ─────────────────────────────────────────────────────────
create table if not exists public.examlab_exams (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  owner_id text not null default 'admin' check (char_length(owner_id) between 1 and 128),
  title text not null check (char_length(title) between 1 and 160),
  subject text not null default '' check (char_length(subject) <= 80),
  level text not null default '' check (char_length(level) <= 60),
  class_id text references public.examlab_classes (id) on delete set null,
  instructions text not null default '' check (char_length(instructions) <= 1500),
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  total_points numeric(10, 2) not null default 0 check (total_points >= 0 and total_points <= 10000),
  question_count integer not null default 0 check (question_count >= 0 and question_count <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.examlab_exams
  add column if not exists owner_id text not null default 'admin';

create index if not exists examlab_exams_class_id_idx
  on public.examlab_exams (class_id);
create index if not exists examlab_exams_owner_id_idx
  on public.examlab_exams (owner_id);
create index if not exists examlab_exams_updated_at_idx
  on public.examlab_exams (updated_at desc);

-- ── 4. Questions (with deterministic answer keys & rubric criteria) ──
create table if not exists public.examlab_questions (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  exam_id text not null references public.examlab_exams (id) on delete cascade,
  sort_order integer not null default 0 check (sort_order >= 0 and sort_order <= 500),
  section text not null default 'General' check (char_length(section) between 1 and 80),
  type text not null check (type in ('mcq', 'true_false', 'fill_blank', 'short_answer', 'open_ended', 'writing')),
  prompt text not null check (char_length(prompt) between 1 and 1500),
  max_points numeric(8, 2) not null default 1 check (max_points > 0 and max_points <= 500),
  answer_key jsonb not null default '{}'::jsonb,
  rubric jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists examlab_questions_exam_order_idx
  on public.examlab_questions (exam_id, sort_order);

-- ── 5. Submissions (multi-page images stay local in browser IndexedDB)
create table if not exists public.examlab_submissions (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  exam_id text not null references public.examlab_exams (id) on delete cascade,
  student_id text references public.examlab_students (id) on delete set null,
  student_name text not null default '' check (char_length(student_name) <= 120),
  detected_student_name text not null default '' check (char_length(detected_student_name) <= 120),
  status text not null default 'unassigned' check (status in ('unassigned', 'extracted', 'suggested', 'approved')),
  page_count integer not null default 0 check (page_count >= 0 and page_count <= 20),
  total_suggested numeric(10, 2) not null default 0 check (total_suggested >= 0 and total_suggested <= 10000),
  total_final numeric(10, 2) not null default 0 check (total_final >= 0 and total_final <= 10000),
  max_points numeric(10, 2) not null default 0 check (max_points >= 0 and max_points <= 10000),
  low_confidence_count integer not null default 0 check (low_confidence_count >= 0 and low_confidence_count <= 500),
  teacher_note text not null default '' check (char_length(teacher_note) <= 2000),
  extraction_notes text not null default '' check (char_length(extraction_notes) <= 1000),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists examlab_submissions_exam_id_idx
  on public.examlab_submissions (exam_id, updated_at desc);

-- ── 6. Per-Question Grading Results ──────────────────────────────────
create table if not exists public.examlab_results (
  submission_id text not null references public.examlab_submissions (id) on delete cascade,
  question_id text not null references public.examlab_questions (id) on delete cascade,
  exam_id text not null references public.examlab_exams (id) on delete cascade,
  extracted_text text not null default '' check (char_length(extracted_text) <= 6000),
  confidence text not null default 'manual' check (confidence in ('high', 'medium', 'low', 'manual')),
  flag_reason text not null default '' check (char_length(flag_reason) <= 400),
  suggested_score numeric(8, 2) not null default 0 check (suggested_score >= 0 and suggested_score <= 500),
  final_score numeric(8, 2) not null default 0 check (final_score >= 0 and final_score <= 500),
  max_points numeric(8, 2) not null default 1 check (max_points > 0 and max_points <= 500),
  grading_source text not null default 'pending' check (grading_source in ('pending', 'deterministic', 'ai_open', 'ai_writing', 'teacher')),
  feedback text not null default '' check (char_length(feedback) <= 2000),
  teacher_comment text not null default '' check (char_length(teacher_comment) <= 1500),
  criterion_scores jsonb not null default '[]'::jsonb,
  key_snapshot jsonb not null default '{}'::jsonb,
  approved boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (submission_id, question_id),
  check (suggested_score <= max_points and final_score <= max_points)
);

create index if not exists examlab_results_exam_id_idx
  on public.examlab_results (exam_id);

-- ── 7. Append-Only Audit Events ──────────────────────────────────────
create table if not exists public.examlab_events (
  id text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  owner_id text not null default 'admin' check (char_length(owner_id) between 1 and 128),
  exam_id text references public.examlab_exams (id) on delete set null,
  submission_id text references public.examlab_submissions (id) on delete set null,
  action text not null check (action in ('exam_created', 'extracted', 'graded', 'override', 'approved', 'unlocked', 'answer_keys_saved')),
  summary text not null check (char_length(summary) between 1 and 400),
  created_at timestamptz not null default now()
);

alter table public.examlab_events
  add column if not exists owner_id text not null default 'admin';

-- Safe constraint refresh for existing deployments
alter table public.examlab_events
  drop constraint if exists examlab_events_action_check;
alter table public.examlab_events
  add constraint examlab_events_action_check
  check (action in ('exam_created', 'extracted', 'graded', 'override', 'approved', 'unlocked', 'answer_keys_saved'));

create index if not exists examlab_events_owner_created_idx
  on public.examlab_events (owner_id, created_at desc);

create index if not exists examlab_events_created_at_idx
  on public.examlab_events (created_at desc);

-- ── Row Level Security: zero client access, server service_role only ─
alter table public.examlab_teachers enable row level security;
alter table public.examlab_teacher_sessions enable row level security;
alter table public.examlab_classes enable row level security;
alter table public.examlab_students enable row level security;
alter table public.examlab_exams enable row level security;
alter table public.examlab_questions enable row level security;
alter table public.examlab_submissions enable row level security;
alter table public.examlab_results enable row level security;
alter table public.examlab_events enable row level security;

revoke all on table public.examlab_teachers from public, anon, authenticated;
revoke all on table public.examlab_teacher_sessions from public, anon, authenticated;
revoke all on table public.examlab_classes from public, anon, authenticated;
revoke all on table public.examlab_students from public, anon, authenticated;
revoke all on table public.examlab_exams from public, anon, authenticated;
revoke all on table public.examlab_questions from public, anon, authenticated;
revoke all on table public.examlab_submissions from public, anon, authenticated;
revoke all on table public.examlab_results from public, anon, authenticated;
revoke all on table public.examlab_events from public, anon, authenticated;

grant select, insert, update, delete on table public.examlab_teachers to service_role;
grant select, insert, update, delete on table public.examlab_teacher_sessions to service_role;
grant select, insert, update, delete on table public.examlab_classes to service_role;
grant select, insert, update, delete on table public.examlab_students to service_role;
grant select, insert, update, delete on table public.examlab_exams to service_role;
grant select, insert, update, delete on table public.examlab_questions to service_role;
grant select, insert, update, delete on table public.examlab_submissions to service_role;
grant select, insert, update, delete on table public.examlab_results to service_role;
grant select, insert on table public.examlab_events to service_role;
