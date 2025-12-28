-- 1. Allow users to see applications that match their login email
-- This "Links" the anonymous application to the registered user automatically by email
drop policy if exists "Allow candidates to view own applications" on public.job_applications;
create policy "Allow candidates to view own applications"
  on public.job_applications
  for select
  using ( email = auth.jwt() ->> 'email' );

-- 2. Create a "Tasks" table for the Worker Portal
create table public.worker_tasks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  assigned_to uuid references auth.users,
  title text not null,
  description text,
  status text default 'pending' check (status in ('pending', 'in_progress', 'submitted', 'accepted', 'denied', 'completed')),
  reward_amount numeric, -- e.g. $0.50 per task
  deadline timestamp with time zone,
  materials jsonb default '[]'::jsonb not null,
  submission_comment text,
  submission_files jsonb default '[]'::jsonb not null,
  review_comment text
);

-- Enable RLS
alter table public.worker_tasks enable row level security;

-- Policies for Worker Tasks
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

-- Insert some dummy tasks for demonstration (we will assign these to the current user in the frontend mock if needed, or dynamically)
-- (Skipping static insert since we don't have your specific User ID yet, handled in frontend or manual admin insert)

insert into storage.buckets (id, name, public)
values ('task-results', 'task-results', false)
on conflict (id) do nothing;

drop policy if exists "Admins manage task results" on storage.objects;
create policy "Admins manage task results"
  on storage.objects
  for all
  using (
    bucket_id = 'task-results'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  )
  with check (
    bucket_id = 'task-results'
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'admin'
    )
  );

drop policy if exists "Workers upload task results" on storage.objects;
create policy "Workers upload task results"
  on storage.objects
  for insert
  with check (
    bucket_id = 'task-results'
    and auth.uid() is not null
  );

drop policy if exists "Workers read own task results" on storage.objects;
create policy "Workers read own task results"
  on storage.objects
  for select
  using (
    bucket_id = 'task-results'
    and (
      exists (
        select 1 from public.profiles p
        where p.id = auth.uid() and p.role = 'admin'
      )
      or exists (
        select 1 from public.worker_tasks wt
        where wt.submission_files @> jsonb_build_array(jsonb_build_object('path', name))
          and (wt.assigned_to = auth.uid() or wt.assigned_to is null)
      )
    )
  );

-- 3. Consultation requests for marketing site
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
  using (true);

-- 4. Job openings for the Careers page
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

-- 5. Admin dashboard metrics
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

insert into public.admin_dashboard_metrics (active_nodes, pending_validations, queue_depth, operational_status, team_access_label, team_access_clearance, notes)
select 24, 842, 'low', 'Operational', 'Admin', 'Level 3 Clearance', 'Seed snapshot'
where not exists (select 1 from public.admin_dashboard_metrics);

-- 6. Worker task admin controls
drop policy if exists "Admins can view worker tasks" on public.worker_tasks;
create policy "Admins can view worker tasks"
  on public.worker_tasks
  for select
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

drop policy if exists "Admins can insert worker tasks" on public.worker_tasks;
create policy "Admins can insert worker tasks"
  on public.worker_tasks
  for insert
  with check (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

drop policy if exists "Admins can update worker tasks" on public.worker_tasks;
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

drop policy if exists "Admins can delete worker tasks" on public.worker_tasks;
create policy "Admins can delete worker tasks"
  on public.worker_tasks
  for delete
  using (
    exists (
      select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'
    )
  );

-- Helper function for admin task insertions via anon key
create or replace function public.admin_insert_worker_task(
  p_title text,
  p_description text,
  p_assigned_to uuid,
  p_reward_amount numeric,
  p_deadline timestamp with time zone,
  p_status text default 'pending',
  p_materials jsonb default '[]'::jsonb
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

  insert into public.worker_tasks (title, description, assigned_to, reward_amount, deadline, status, materials)
  values (
    p_title,
    p_description,
    p_assigned_to,
    p_reward_amount,
    p_deadline,
    coalesce(p_status, 'pending'),
    coalesce(p_materials, '[]'::jsonb)
  )
  returning * into new_task;

  return new_task;
end;
$$;

grant execute on function public.admin_insert_worker_task(
  text,
  text,
  uuid,
  numeric,
  timestamp with time zone,
  text,
  jsonb
) to anon, authenticated;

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
