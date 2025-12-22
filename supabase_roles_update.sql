-- 1. Add new columns to the profiles table
alter table public.profiles 
add column if not exists role text default 'client' check (role in ('client', 'admin', 'specialist')),
add column if not exists status text default 'pending' check (status in ('pending', 'verified', 'suspended'));

-- 2. Create a function to handle email verification updates
-- This function runs when the user clicks the email link and auth.users is updated
create or replace function public.handle_user_verification()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  -- If email_confirmed_at was null and is now set, mark profile as verified
  if old.email_confirmed_at is null and new.email_confirmed_at is not null then
    update public.profiles
    set status = 'verified'
    where id = new.id;
  end if;
  return new;
end;
$$;

-- 3. Create the trigger on auth.users update
-- Note: You must run this in the SQL Editor as a Superuser (default in Supabase dashboard)
drop trigger if exists on_auth_user_verification on auth.users;
create trigger on_auth_user_verification
  after update on auth.users
  for each row execute procedure public.handle_user_verification();

-- 4. Update the original insert trigger to set initial role/status
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role, status)
  values (
    new.id, 
    coalesce(new.raw_user_meta_data->>'full_name', 'New User'),
    'client', 
    case when new.email_confirmed_at is not null then 'verified' else 'pending' end
  );
  return new;
end;
$$;
