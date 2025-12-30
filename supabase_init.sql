-- ==========================================
-- 1. Profiles & Authentication
-- ==========================================

-- Create a private profile table that automatically syncs with auth.users
create table if not exists public.profiles (
  id uuid references auth.users not null primary key,
  updated_at timestamp with time zone,
  full_name text,
  company_name text,
  avatar_url text,
  website text,
  role text default 'user',  -- Added role column
  status text default 'pending', -- Added status column
  
  constraint username_length check (char_length(full_name) >= 3)
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Create policies for profiles
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url, role)
  values (
    new.id, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url',
    coalesce(new.raw_user_meta_data->>'role', 'user')
  );
  return new;
end;
$$;

-- Trigger to call the function on signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ==========================================
-- 2. Job Applications
-- ==========================================

create table if not exists public.job_applications (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  full_name text not null,
  email text not null,
  linkedin_url text,
  job_title text not null, -- snapshot of the job title they applied for
  resume_url text not null, -- path to the file in storage
  status text default 'new' check (status in ('new', 'reviewed', 'interview_scheduled', 'accepted', 'declined', 'rejected')),
  interview_scheduled_at timestamp with time zone,
  interview_mode text,
  interviewer text,
  admin_notes text,
  decision_notes text,
  status_updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.job_applications enable row level security;

create policy "Allow public insert for applications"
  on public.job_applications
  for insert
  with check (true);

-- Link anonymous applications to registered users by email if they sign up later
create policy "Allow candidates to view own applications"
  on public.job_applications
  for select
  using ( email = auth.jwt() ->> 'email' );

create policy "Admins can view job applications"
  on public.job_applications
  for select
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can manage job applications"
  on public.job_applications
  for all
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );


-- ==========================================
-- 3. Worker Tasks
-- ==========================================

create table if not exists public.worker_tasks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  assigned_to uuid references auth.users,
  title text not null,
  description text,
  status text default 'pending' check (status in ('pending', 'in_progress', 'submitted', 'accepted', 'denied', 'completed')),
  reward_amount numeric,
  deadline timestamp with time zone,
  materials jsonb default '[]'::jsonb not null,
  submission_comment text,
  submission_files jsonb default '[]'::jsonb not null,
  review_comment text,
  task_type text default null -- Added task_type
);

alter table public.worker_tasks enable row level security;

create policy "Workers can view assigned tasks"
  on public.worker_tasks
  for select
  using ( auth.uid() = assigned_to or assigned_to is null );

create policy "Workers can update task status"
  on public.worker_tasks
  for update
  using ( auth.uid() = assigned_to );

create policy "Workers can claim available tasks"
  on public.worker_tasks
  for update
  using ( assigned_to is null )
  with check ( assigned_to = auth.uid() );

-- Admin policies for tasks
create policy "Admins can view worker tasks"
  on public.worker_tasks
  for select
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can insert worker tasks"
  on public.worker_tasks
  for insert
  with check (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can update worker tasks"
  on public.worker_tasks
  for update
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can delete worker tasks"
  on public.worker_tasks
  for delete
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );


-- ==========================================
-- 4. Job Openings
-- ==========================================

create table if not exists public.job_openings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  title text not null,
  department text,
  location text,
  employment_type text,
  description text,
  is_active boolean default true,
  display_order integer default 0
);

alter table public.job_openings enable row level security;

create policy "Public can view active job openings"
  on public.job_openings
  for select
  using (is_active);

create policy "Admins can view all job openings"
  on public.job_openings
  for select
  using (
    exists (
      select 1
      from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can insert job openings"
  on public.job_openings
  for insert
  with check (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can update job openings"
  on public.job_openings
  for update
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can delete job openings"
  on public.job_openings
  for delete
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );


-- ==========================================
-- 5. Consultation Requests
-- ==========================================

create table if not exists public.consultation_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  contact_name text not null,
  contact_email text not null,
  company_name text,
  project_scope text,
  preferred_times text not null,
  status text default 'new' check (status in ('new','contacted','scheduled','closed'))
);

alter table public.consultation_requests enable row level security;

create policy "Public can submit consultation requests"
  on public.consultation_requests
  for insert
  with check (true);

create policy "Public can view consultation requests"
  on public.consultation_requests
  for select
  using (true); -- Broad access for simplicity in this demo, usually would be restricted


-- ==========================================
-- 6. Dashboard Metrics
-- ==========================================

create table if not exists public.admin_dashboard_metrics (
  id uuid primary key default gen_random_uuid(),
  snapshot_date timestamp with time zone default timezone('utc'::text, now()) not null,
  active_nodes integer not null default 0,
  pending_validations integer not null default 0,
  queue_depth text default 'unknown',
  operational_status text default 'Operational',
  team_access_label text default 'Admin',
  team_access_clearance text default 'Level 1 Clearance',
  notes text
);

alter table public.admin_dashboard_metrics enable row level security;

create policy "Admins can read dashboard metrics"
  on public.admin_dashboard_metrics
  for select
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

create policy "Admins can manage dashboard metrics"
  on public.admin_dashboard_metrics
  for all
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );


-- ==========================================
-- 7. Storage Buckets & Policies
-- ==========================================

insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('task-results', 'task-results', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('task-materials', 'task-materials', false)
on conflict (id) do nothing;

-- Resumes
create policy "Public Access to Upload Resumes"
  on storage.objects for insert
  with check ( bucket_id = 'resumes' );

create policy "Staff Access to Resumes"
  on storage.objects for select
  using ( bucket_id = 'resumes' and auth.role() = 'authenticated' );

-- Task Results
create policy "Admins manage task results"
  on storage.objects for all
  using (
    bucket_id = 'task-results'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    bucket_id = 'task-results'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy "Workers upload task results"
  on storage.objects for insert
  with check (
    bucket_id = 'task-results'
    and auth.uid() is not null
  );

create policy "Workers read own task results"
  on storage.objects for select
  using (
    bucket_id = 'task-results'
    and (
      exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
      or exists (
        select 1 from public.worker_tasks wt
        where wt.submission_files @> jsonb_build_array(jsonb_build_object('path', name))
          and (wt.assigned_to = auth.uid() or wt.assigned_to is null)
      )
    )
  );
  
-- Task Materials
create policy "Admins manage task materials"
  on storage.objects for all
  using (
    bucket_id = 'task-materials'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  )
  with check (
    bucket_id = 'task-materials'
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );
  
create policy "Workers read task materials"
  on storage.objects for select
  using (
    bucket_id = 'task-materials'
    and auth.uid() is not null
  );


-- ==========================================
-- 8. Functions
-- ==========================================

-- Admin insert worker task (Updated with p_task_type)
create or replace function public.admin_insert_worker_task(
  p_title text,
  p_description text,
  p_assigned_to uuid,
  p_reward_amount numeric,
  p_deadline timestamp with time zone,
  p_status text default 'pending',
  p_materials jsonb default '[]'::jsonb,
  p_task_type text default null
)
returns public.worker_tasks
language plpgsql
security definer
set search_path = public
as $$
declare
  new_task public.worker_tasks;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  ) then
    raise exception 'Admin role required' using errcode = '42501';
  end if;

  insert into public.worker_tasks (title, description, assigned_to, reward_amount, deadline, status, materials, task_type)
  values (
    p_title,
    p_description,
    p_assigned_to,
    p_reward_amount,
    p_deadline,
    coalesce(p_status, 'pending'),
    coalesce(p_materials, '[]'::jsonb),
    p_task_type
  )
  returning * into new_task;

  return new_task;
end;
$$;

grant execute on function public.admin_insert_worker_task(
  text, text, uuid, numeric, timestamp with time zone, text, jsonb, text
) to anon, authenticated;


-- Admin delete worker task
create or replace function public.admin_delete_worker_task(p_task_id uuid)
returns public.worker_tasks
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_task public.worker_tasks;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  ) then
    raise exception 'Admin role required' using errcode = '42501';
  end if;

  delete from public.worker_tasks
  where id = p_task_id
  returning * into deleted_task;

  return deleted_task;
end;
$$;

grant execute on function public.admin_delete_worker_task(uuid) to anon, authenticated;

-- Admin delete job opening
create or replace function public.admin_delete_job_opening(p_job_id uuid)
returns public.job_openings
language plpgsql
security definer
set search_path = public
as $$
declare
  deleted_job public.job_openings;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  ) then
    raise exception 'Admin role required' using errcode = '42501';
  end if;

  delete from public.job_openings
  where id = p_job_id
  returning * into deleted_job;

  return deleted_job;
end;
$$;

grant execute on function public.admin_delete_job_opening(uuid) to anon, authenticated;


-- ==========================================
-- 9. Seed Data
-- ==========================================

-- Seed Jobs
insert into public.job_openings (title, department, location, employment_type, description, display_order)
select
  'Operations Analyst - Certification Program',
  'Infrastructure Operations',
  'London, UK / Remote',
  'Full-time',
  'Support our global data validation infrastructure. Monitor quality metrics, coordinate with client technical teams, and contribute to operational process improvement.',
  1
where not exists (select 1 from public.job_openings where title = 'Operations Analyst - Certification Program');

insert into public.job_openings (title, department, location, employment_type, description, display_order)
select
  'Quality Assurance Lead',
  'Trust & Safety',
  'Remote (UK timezone)',
  'Full-time',
  'Oversee quality protocols for our content moderation and safety workflows. Develop consensus mechanisms and calibration procedures for distributed verification teams.',
  2
where not exists (select 1 from public.job_openings where title = 'Quality Assurance Lead');

insert into public.job_openings (title, department, location, employment_type, description, display_order)
select
  'Data Annotation Specialist',
  'AI Training Infrastructure',
  'Remote',
  'Contract / Full-time',
  'Join our expert annotator pool working on RLHF and machine learning training datasets. Requires domain expertise in medical, legal, or financial domains.',
  3
where not exists (select 1 from public.job_openings where title = 'Data Annotation Specialist');

-- Seed Dashboard Metrics
insert into public.admin_dashboard_metrics (active_nodes, pending_validations, queue_depth, operational_status, team_access_label, team_access_clearance, notes)
select 24, 842, 'low', 'Operational', 'Admin', 'Level 3 Clearance', 'Seed snapshot'
where not exists (select 1 from public.admin_dashboard_metrics);
