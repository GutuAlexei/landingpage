-- 1. Allow users to see applications that match their login email
-- This "Links" the anonymous application to the registered user automatically by email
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
  status text default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  reward_amount numeric, -- e.g. $0.50 per task
  deadline timestamp with time zone
);

-- Enable RLS
alter table public.worker_tasks enable row level security;

-- Policies for Worker Tasks
create policy "Workers can view assigned tasks"
  on public.worker_tasks
  for select
  using ( auth.uid() = assigned_to );

create policy "Workers can update task status"
  on public.worker_tasks
  for update
  using ( auth.uid() = assigned_to );

-- Insert some dummy tasks for demonstration (we will assign these to the current user in the frontend mock if needed, or dynamically)
-- (Skipping static insert since we don't have your specific User ID yet, handled in frontend or manual admin insert)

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
