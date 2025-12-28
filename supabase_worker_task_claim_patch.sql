-- Patch: allow specialists to claim unassigned worker tasks
-- Run in Supabase SQL after deploying code changes enabling task claiming.

drop policy if exists "Workers can claim available tasks" on public.worker_tasks;

create policy "Workers can claim available tasks"
  on public.worker_tasks
  for update
  using (assigned_to is null)
  with check (assigned_to = auth.uid());
