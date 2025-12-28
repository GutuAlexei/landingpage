-- Patch: extend worker task review statuses
-- Run inside Supabase SQL editor to allow submitted/accepted/denied states.

alter table public.worker_tasks
	drop constraint if exists worker_tasks_status_check;

alter table public.worker_tasks
	add constraint worker_tasks_status_check
	check (status in ('pending', 'in_progress', 'submitted', 'accepted', 'denied', 'completed'));
