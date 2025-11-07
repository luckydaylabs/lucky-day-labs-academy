-- =====================================================
-- COMPREHENSIVE PERMISSION ARCHITECTURE MIGRATION
-- =====================================================

-- Step 1: Create course_instructors table
-- =====================================================
create table public.course_instructors (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  assigned_at timestamptz default now(),
  unique(course_id, user_id)
);

alter table public.course_instructors enable row level security;

-- Step 2: Create helper functions (security definer)
-- =====================================================

-- Check if user is THE super admin
create or replace function public.is_super_admin(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = _user_id 
    and email = 'andy@luckydaylabs.ai'
  )
$$;

-- Check if user is instructor for specific course
create or replace function public.is_course_instructor(_user_id uuid, _course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select 
    is_super_admin(_user_id) or
    exists (
      select 1 from public.course_instructors
      where user_id = _user_id and course_id = _course_id
    )
$$;

-- Check if user is enrolled in course
create or replace function public.is_enrolled_in_course(_user_id uuid, _course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.enrollments
    where user_id = _user_id 
    and course_id = _course_id
    and status = 'active'
  )
$$;

-- Check instructor access via module
create or replace function public.is_module_instructor(_user_id uuid, _module_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 
    from public.modules m
    where m.id = _module_id
    and is_course_instructor(_user_id, m.course_id)
  )
$$;

-- Check instructor access via lesson
create or replace function public.is_lesson_instructor(_user_id uuid, _lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 
    from public.lessons l
    join public.modules m on m.id = l.module_id
    where l.id = _lesson_id
    and is_course_instructor(_user_id, m.course_id)
  )
$$;

-- Check if user is enrolled in lesson's course
create or replace function public.is_enrolled_in_lesson(_user_id uuid, _lesson_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.lessons l
    join public.modules m on m.id = l.module_id
    where l.id = _lesson_id
    and is_enrolled_in_course(_user_id, m.course_id)
  )
$$;

-- Step 3: Update RLS Policies
-- =====================================================

-- COURSES TABLE
drop policy if exists "Anyone can view published courses" on public.courses;
drop policy if exists "Instructors can manage courses" on public.courses;

create policy "Students can view enrolled courses"
  on public.courses for select
  using (is_enrolled_in_course(auth.uid(), id));

create policy "Course instructors can manage their courses"
  on public.courses for all
  using (is_course_instructor(auth.uid(), id))
  with check (is_course_instructor(auth.uid(), id));

-- MODULES TABLE
drop policy if exists "Users can view modules of enrolled/published courses" on public.modules;
drop policy if exists "Instructors can manage modules" on public.modules;

create policy "Students can view enrolled course modules"
  on public.modules for select
  using (is_enrolled_in_course(auth.uid(), course_id));

create policy "Course instructors can manage their modules"
  on public.modules for all
  using (is_course_instructor(auth.uid(), course_id))
  with check (is_course_instructor(auth.uid(), course_id));

-- LESSONS TABLE
drop policy if exists "Users can view lessons of enrolled/published courses" on public.lessons;
drop policy if exists "Instructors can manage lessons" on public.lessons;

create policy "Students can view enrolled course lessons"
  on public.lessons for select
  using (is_enrolled_in_lesson(auth.uid(), id));

create policy "Course instructors can manage their lessons"
  on public.lessons for all
  using (is_lesson_instructor(auth.uid(), id))
  with check (is_lesson_instructor(auth.uid(), id));

-- ASSIGNMENTS TABLE
drop policy if exists "Users can view assignments" on public.assignments;
drop policy if exists "Instructors can manage assignments" on public.assignments;

create policy "Students can view enrolled course assignments"
  on public.assignments for select
  using (
    exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      where l.id = assignments.lesson_id
      and is_enrolled_in_course(auth.uid(), m.course_id)
    )
  );

create policy "Course instructors can manage their assignments"
  on public.assignments for all
  using (
    exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      where l.id = assignments.lesson_id
      and is_course_instructor(auth.uid(), m.course_id)
    )
  )
  with check (
    exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      where l.id = assignments.lesson_id
      and is_course_instructor(auth.uid(), m.course_id)
    )
  );

-- EVENTS TABLE
drop policy if exists "Users can view events for enrolled courses" on public.events;
drop policy if exists "Instructors can manage events" on public.events;

create policy "Students can view enrolled course events"
  on public.events for select
  using (is_enrolled_in_course(auth.uid(), course_id));

create policy "Course instructors can manage their events"
  on public.events for all
  using (is_course_instructor(auth.uid(), course_id))
  with check (is_course_instructor(auth.uid(), course_id));

-- SUBMISSIONS TABLE
drop policy if exists "Users can view own submissions" on public.submissions;
drop policy if exists "Users can create own submissions" on public.submissions;
drop policy if exists "Instructors can update submissions (for grading)" on public.submissions;

create policy "Students can view own submissions"
  on public.submissions for select
  using (auth.uid() = user_id);

create policy "Students can create own submissions"
  on public.submissions for insert
  with check (auth.uid() = user_id);

create policy "Course instructors can manage their course submissions"
  on public.submissions for all
  using (
    exists (
      select 1 
      from public.assignments a
      join public.lessons l on l.id = a.lesson_id
      join public.modules m on m.id = l.module_id
      where a.id = submissions.assignment_id
      and is_course_instructor(auth.uid(), m.course_id)
    )
  )
  with check (
    exists (
      select 1 
      from public.assignments a
      join public.lessons l on l.id = a.lesson_id
      join public.modules m on m.id = l.module_id
      where a.id = submissions.assignment_id
      and is_course_instructor(auth.uid(), m.course_id)
    )
  );

-- ENROLLMENTS TABLE
drop policy if exists "Users can view own enrollments" on public.enrollments;
drop policy if exists "Users can create own enrollments" on public.enrollments;
drop policy if exists "Users can update own enrollments" on public.enrollments;

create policy "Students can view own enrollments"
  on public.enrollments for select
  using (auth.uid() = user_id);

create policy "Students can create own enrollments"
  on public.enrollments for insert
  with check (auth.uid() = user_id);

create policy "Course instructors can manage their course enrollments"
  on public.enrollments for all
  using (is_course_instructor(auth.uid(), course_id))
  with check (is_course_instructor(auth.uid(), course_id));

-- COURSE_INSTRUCTORS TABLE (new)
create policy "Instructors can view own assignments"
  on public.course_instructors for select
  using (auth.uid() = user_id or is_super_admin(auth.uid()));

create policy "Super admin can manage course instructors"
  on public.course_instructors for all
  using (is_super_admin(auth.uid()))
  with check (is_super_admin(auth.uid()));