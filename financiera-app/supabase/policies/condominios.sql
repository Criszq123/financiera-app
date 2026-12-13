begin;

alter table public.condominios enable row level security;

revoke all privileges on table public.condominios
  from anon, authenticated, public;

grant select, insert on table public.condominios to authenticated;

create policy condominios_authenticated_select
  on public.condominios
  for select
  to authenticated
  using (true);

create policy condominios_authenticated_insert
  on public.condominios
  for insert
  to authenticated
  with check (true);

commit;
