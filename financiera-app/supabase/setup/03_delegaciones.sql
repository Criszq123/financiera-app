begin;

create table public.delegaciones (
  id bigint generated always as identity primary key,
  nombre_delegacion text not null unique check (btrim(nombre_delegacion) <> ''),
  condominio_nombre text
    references public.condominios(nombre_condominio)
    on update cascade
    on delete restrict
);

create index delegaciones_condominio_nombre_idx
  on public.delegaciones (condominio_nombre);

alter table public.clientes
  add column delegacion_nombre text
  references public.delegaciones(nombre_delegacion)
  on update cascade
  on delete restrict;

alter table public.clientes
  add constraint clientes_delegacion_nombre_required
  check (delegacion_nombre is not null) not valid;

create index clientes_delegacion_nombre_idx
  on public.clientes (delegacion_nombre);

commit;
