-- Patch: allow workers to see unassigned tasks
-- Run this in Supabase SQL after you've deployed the updated code.

drop policy if exists "Workers can view assigned tasks" on public.worker_tasks;

create policy "Workers can view assigned tasks"
  on public.worker_tasks
  for select
  using ( auth.uid() = assigned_to or assigned_to is null );
