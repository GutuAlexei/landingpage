-- Patch: enable worker deliverable uploads
-- Run this after deploying worker submission changes.

alter table public.worker_tasks
    add column if not exists submission_comment text,
    add column if not exists submission_files jsonb default '[]'::jsonb not null;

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
