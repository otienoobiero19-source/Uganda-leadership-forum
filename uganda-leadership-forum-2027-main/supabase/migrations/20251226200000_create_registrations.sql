create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  first_name text not null check (char_length(first_name) between 2 and 80),
  last_name text not null check (char_length(last_name) between 2 and 80),
  email text not null check (char_length(email) between 5 and 255),
  phone text not null check (char_length(phone) between 7 and 30),
  country text not null check (char_length(country) between 2 and 80),
  city text not null check (char_length(city) between 1 and 100),
  organisation text not null check (char_length(organisation) between 1 and 160),
  created_at timestamptz not null default now()
);

create unique index registrations_email_lower_key on public.registrations (lower(email));
create index registrations_created_at_idx on public.registrations (created_at desc);

grant insert on public.registrations to anon, authenticated;
grant all on public.registrations to service_role;

alter table public.registrations enable row level security;

create policy "Anyone can pre-register" on public.registrations
  for insert to anon, authenticated
  with check (true);
