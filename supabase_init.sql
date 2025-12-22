-- Create a private profile table that automatically syncs with auth.users
create table public.profiles (
  id uuid references auth.users not null primary key,
  updated_at timestamp with time zone,
  full_name text,
  company_name text,
  avatar_url text,
  website text,
  
  constraint username_length check (char_length(full_name) >= 3)
);

-- Enable RLS
alter table public.profiles enable row level security;

-- Create policies for profiles
create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$;

-- Trigger to call the function on signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create a table for Consultation Requests (from the landing page)
create table public.consultation_requests (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users, -- Optional, can be null for public requests
  email text not null,
  company text,
  message text,
  status text default 'pending' check (status in ('pending', 'reviewed', 'contacted'))
);

-- Enable RLS for requests
alter table public.consultation_requests enable row level security;

-- Allow anyone to create a request (public form)
create policy "Enable insert for everyone"
    on public.consultation_requests
    for insert
    with check (true);

-- Only admins/service role can view all requests (for now restricting to own user if logged in)
create policy "Users can view their own requests"
    on public.consultation_requests
    for select
    using (auth.uid() = user_id);
