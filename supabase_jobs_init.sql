-- 1. Create a table for Job Applications
create table public.job_applications (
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

-- Enable RLS
alter table public.job_applications enable row level security;

-- Allow anyone to insert (public application form)
create policy "Allow public insert for applications"
  on public.job_applications
  for insert
  with check (true);

drop policy if exists "Restrict viewing to authenticated staff" on public.job_applications;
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

drop policy if exists "Admins can manage job applications" on public.job_applications;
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

-- 2. Create the Storage Bucket for Resumes
-- Note: You usually have to create the bucket in the dashboard, but we can try to insert into storage.buckets if permissions allow.
-- BETTER ADVICE: Go to Storage -> Create new bucket 'resumes' -> Public: false.
-- The policies below assume the bucket 'resumes' exists.

-- Storage Policies (You must copy these to the Storage section in SQL Editor)

-- Allow public to upload to 'resumes' bucket
create policy "Public Access to Upload Resumes"
  on storage.objects
  for insert
  with check ( bucket_id = 'resumes' );

-- Restrict viewing/downloading to admin (authenticated)
create policy "Staff Access to Resumes"
  on storage.objects
  for select
  using ( bucket_id = 'resumes' and auth.role() = 'authenticated' );
