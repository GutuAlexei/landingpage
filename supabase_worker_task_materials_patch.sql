-- Patch: enable worker task material attachments
-- Run this script in Supabase SQL to add the JSON materials column, updated RPC helper,
-- and a private storage bucket with appropriate policies.

alter table public.worker_tasks
    add column if not exists materials jsonb default '[]'::jsonb not null;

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

insert into storage.buckets (id, name, public)
values ('task-materials', 'task-materials', false)
on conflict (id) do nothing;

drop policy if exists "Admins upload task materials" on storage.objects;
create policy "Admins upload task materials"
  on storage.objects
  for insert
  with check (
    bucket_id = 'task-materials'
    and auth.uid() is not null
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists "Admins delete task materials" on storage.objects;
create policy "Admins delete task materials"
  on storage.objects
  for delete
  using (
    bucket_id = 'task-materials'
    and auth.uid() is not null
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'admin'
    )
  );

drop policy if exists "Task members read materials" on storage.objects;
create policy "Task members read materials"
  on storage.objects
  for select
  using (
    bucket_id = 'task-materials'
    and auth.uid() is not null
    and (
      exists (
        select 1
        from public.profiles p
        where p.id = auth.uid()
          and p.role = 'admin'
      )
      or exists (
        select 1
        from public.worker_tasks wt
        where wt.materials @> jsonb_build_array(jsonb_build_object('path', name))
          and (wt.assigned_to = auth.uid() or wt.assigned_to is null)
      )
    )
  );
