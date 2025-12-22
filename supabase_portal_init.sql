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
