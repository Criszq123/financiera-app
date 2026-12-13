begin;

alter table public.clientes enable row level security;

revoke all privileges on table public.clientes
  from anon, authenticated, public;

grant select, insert on table public.clientes to authenticated;
grant update (nombre, monto, interes, fecha_pago, delegacion_nombre)
  on table public.clientes to authenticated;

drop policy if exists clientes_authenticated_select on public.clientes;
drop policy if exists clientes_authenticated_insert on public.clientes;
drop policy if exists clientes_authenticated_update_delegacion on public.clientes;
drop policy if exists clientes_authenticated_update on public.clientes;

create policy clientes_authenticated_select
  on public.clientes
  for select
  to authenticated
  using (true);

create policy clientes_authenticated_insert
  on public.clientes
  for insert
  to authenticated
  with check (true);

create policy clientes_authenticated_update
  on public.clientes
  for update
  to authenticated
  using (true)
  with check (true);

commit;
