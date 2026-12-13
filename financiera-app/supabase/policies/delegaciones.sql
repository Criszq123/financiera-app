begin;

alter table public.delegaciones enable row level security;

revoke all privileges on table public.delegaciones
  from anon, authenticated, public;
revoke update (condominio_nombre) on table public.delegaciones
  from anon, authenticated, public;

grant select, insert on table public.delegaciones to authenticated;
grant update (condominio_nombre)
  on table public.delegaciones to authenticated;

drop policy if exists delegaciones_authenticated_select
  on public.delegaciones;
drop policy if exists delegaciones_authenticated_insert
  on public.delegaciones;
drop policy if exists delegaciones_authenticated_update_condominio
  on public.delegaciones;

create policy delegaciones_authenticated_select
  on public.delegaciones
  for select
  to authenticated
  using (true);

create policy delegaciones_authenticated_insert
  on public.delegaciones
  for insert
  to authenticated
  with check (true);

create policy delegaciones_authenticated_update_condominio
  on public.delegaciones
  for update
  to authenticated
  using (condominio_nombre is null)
  with check (condominio_nombre is not null);

commit;
