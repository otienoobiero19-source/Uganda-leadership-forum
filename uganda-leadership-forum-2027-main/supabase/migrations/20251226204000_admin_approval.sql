create type public.admin_access_status as enum ('pending', 'approved', 'rejected');

create table public.admin_access (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  status public.admin_access_status not null default 'pending',
  is_owner boolean not null default false,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_access enable row level security;
grant select on public.admin_access to authenticated;
grant all on public.admin_access to service_role;

create or replace function public.is_owner(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.admin_access
    where user_id = _user_id
      and is_owner = true
      and status = 'approved'
  )
$$;

create or replace function public.is_approved_admin(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admin_access
    where user_id = _user_id
      and status = 'approved'
  )
$$;

create policy "Users can view their own admin access"
  on public.admin_access for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Owner can view all admin access"
  on public.admin_access for select to authenticated
  using (public.is_owner((select auth.uid())));

create or replace function public.ensure_admin_access()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  owner_email constant text := 'otienoobiero19@gmail.com';
begin
  if new.email is not null then
    insert into public.admin_access (user_id, email, status, is_owner)
    values (
      new.id,
      lower(new.email),
      case when lower(new.email) = owner_email then 'approved'::public.admin_access_status else 'pending'::public.admin_access_status end,
      lower(new.email) = owner_email
    )
    on conflict (user_id) do update
      set email = excluded.email,
          status = case when excluded.is_owner then 'approved'::public.admin_access_status else public.admin_access.status end,
          is_owner = excluded.is_owner,
          updated_at = now();
  end if;
  return new;
end;
$$;

revoke execute on function public.ensure_admin_access() from public, anon, authenticated;

drop trigger if exists ensure_admin_access on auth.users;
create trigger ensure_admin_access
  after insert or update of email on auth.users
  for each row execute function public.ensure_admin_access();

insert into public.admin_access (user_id, email, status, is_owner)
select u.id, lower(u.email), 'approved', true
from auth.users u
where lower(u.email) = 'otienoobiero19@gmail.com'
on conflict (user_id) do update
set email = excluded.email,
    status = 'approved',
    is_owner = true,
    approved_at = coalesce(public.admin_access.approved_at, now()),
    updated_at = now();

create or replace function public.approve_admin(_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner((select auth.uid())) then
    return false;
  end if;
  update public.admin_access
  set status = 'approved',
      approved_by = (select auth.uid()),
      approved_at = now(),
      updated_at = now()
  where user_id = _user_id;
  return found;
end;
$$;
revoke execute on function public.approve_admin(uuid) from public, anon;
grant execute on function public.approve_admin(uuid) to authenticated;

create or replace function public.reject_admin(_user_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_owner((select auth.uid())) then
    return false;
  end if;
  update public.admin_access
  set status = 'rejected',
      approved_by = (select auth.uid()),
      approved_at = null,
      updated_at = now()
  where user_id = _user_id;
  return found;
end;
$$;
revoke execute on function public.reject_admin(uuid) from public, anon;
grant execute on function public.reject_admin(uuid) to authenticated;

drop policy if exists "Authenticated users can view pre-registrations" on public.registrations;
create policy "Approved admins can view pre-registrations"
  on public.registrations for select to authenticated
  using (public.is_approved_admin((select auth.uid())));
