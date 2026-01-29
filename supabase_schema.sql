-- 1. Create the expenses table
create table public.expenses (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  date date not null,
  item text not null,
  category text not null,
  type text not null,
  amount numeric not null,
  note text
);

-- 2. Create the settings table for storing budget
create table public.settings (
  key text primary key,
  value numeric
);

-- 3. Insert a default budget record
insert into public.settings (key, value) values ('budget', 0)
on conflict (key) do nothing;

-- 4. Enable Row Level Security (RLS) - Optional for personal project but recommended
-- For a simple personal project without auth, you might need to disable RLS or add a policy for anon access.
-- WARNING: The following policies allow ANYONE with your API key to read/write.
-- Ideally, you should implement Authentication.

alter table public.expenses enable row level security;
alter table public.settings enable row level security;

create policy "Enable read access for all users" on public.expenses for select using (true);
create policy "Enable insert access for all users" on public.expenses for insert with check (true);
create policy "Enable update access for all users" on public.expenses for update using (true);
create policy "Enable delete access for all users" on public.expenses for delete using (true);

create policy "Enable read access for all users" on public.settings for select using (true);
create policy "Enable insert access for all users" on public.settings for insert with check (true);
create policy "Enable update access for all users" on public.settings for update using (true);
