create or replace function public.is_owner(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    exists (
      select 1
      from auth.users u
      where u.id = _user_id
        and lower(u.email) = 'otienoobiero19@gmail.com'
    )
    or exists (
      select 1
      from public.admin_access a
      where a.user_id = _user_id
        and a.is_owner = true
        and a.status = 'approved'
    )
$$;

create or replace function public.is_approved_admin(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    exists (
      select 1
      from auth.users u
      where u.id = _user_id
        and lower(u.email) = 'otienoobiero19@gmail.com'
    )
    or exists (
      select 1
      from public.admin_access a
      where a.user_id = _user_id
        and a.status = 'approved'
    )
$$;

create or replace function public.ensure_admin_access()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  owner_email constant text := 'otienoobiero19@gmail.com';
begin
  insert into public.admin_access (user_id, email, status, is_owner)
  values (
    new.id,
    lower(new.email),
    case
      when lower(new.email) = owner_email then 'approved'::public.admin_access_status
      else 'pending'::public.admin_access_status
    end,
    lower(new.email) = owner_email
  )
  on conflict (user_id) do update
    set email = excluded.email,
        status = case
          when excluded.is_owner then 'approved'::public.admin_access_status
          else public.admin_access.status
        end,
        is_owner = excluded.is_owner,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists ensure_admin_access on auth.users;
create trigger ensure_admin_access
  after insert or update of email on auth.users
  for each row execute function public.ensure_admin_access();
