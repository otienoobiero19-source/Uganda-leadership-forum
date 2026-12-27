-- Remove the previous admin allowlist. Every authenticated account may view registrations.

drop policy if exists "Admins can view pre-registrations" on public.registrations;
drop policy if exists "Authenticated users can view pre-registrations" on public.registrations;
drop policy if exists "Anyone can pre-register" on public.registrations;
drop policy if exists "Users can read their own roles" on public.user_roles;

drop trigger if exists grant_admin_on_signup on auth.users;
drop trigger if exists grant_admin_on_email_approval on public.admin_emails;

drop function if exists public.grant_admin_on_signup();
drop function if exists public.grant_admin_on_email_approval();
drop function if exists public.has_role(uuid, public.app_role);

drop table if exists public.admin_emails;
drop table if exists public.user_roles;
drop type if exists public.app_role;

grant select on public.registrations to authenticated;
alter table public.registrations enable row level security;

create policy "Authenticated users can view pre-registrations" on public.registrations
  for select to authenticated
  using (true);

create policy "Anyone can pre-register" on public.registrations
  for insert to anon, authenticated
  with check (true);
