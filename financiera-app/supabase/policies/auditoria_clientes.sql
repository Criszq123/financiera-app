begin;

alter table public.auditoria_clientes enable row level security;

revoke all privileges on table public.auditoria_clientes
  from anon, authenticated, public;

grant select on table public.auditoria_clientes to authenticated;

drop policy if exists auditoria_clientes_authenticated_select
  on public.auditoria_clientes;

create policy auditoria_clientes_authenticated_select
  on public.auditoria_clientes
  for select
  to authenticated
  using (true);

commit;
