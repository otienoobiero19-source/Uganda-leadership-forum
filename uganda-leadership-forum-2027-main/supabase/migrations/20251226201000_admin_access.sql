grant select on public.registrations to authenticated;
grant all on public.registrations to service_role;

create policy "Authenticated users can view pre-registrations" on public.registrations
  for select to authenticated
  using (true);

create index if not exists registrations_created_at_idx on public.registrations (created_at desc, id);
