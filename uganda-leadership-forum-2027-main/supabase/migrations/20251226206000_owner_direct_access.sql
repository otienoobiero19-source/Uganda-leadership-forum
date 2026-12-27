create or replace function public.is_owner(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select
    coalesce(
      (
        select lower(u.email) = 'otienoobiero19@gmail.com'
        from auth.users u
        where u.id = _user_id
      ),
      false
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
    coalesce(
      (
        select lower(u.email) = 'otienoobiero19@gmail.com'
        from auth.users u
        where u.id = _user_id
      ),
      false
    )
    or exists (
      select 1
      from public.admin_access a
      where a.user_id = _user_id
        and a.status = 'approved'
    )
$$;

insert into public.admin_access (user_id, email, status, is_owner, approved_at, updated_at)
select u.id, lower(u.email), 'approved', true, now(), now()
from auth.users u
where lower(u.email) = 'otienoobiero19@gmail.com'
on conflict (user_id) do update
set email = excluded.email,
    status = 'approved',
    is_owner = true,
    approved_at = coalesce(public.admin_access.approved_at, now()),
    updated_at = now();
