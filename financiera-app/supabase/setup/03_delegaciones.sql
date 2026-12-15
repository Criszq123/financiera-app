begin;

create table public.delegaciones (
  id bigint generated always as identity primary key,
  nombre_delegacion text not null unique check (btrim(nombre_delegacion) <> ''),
  condominio_id bigint,
  constraint delegaciones_condominio_id_fkey
    foreign key (condominio_id)
    references public.condominios(id)
    on update cascade
    on delete restrict
);

create index delegaciones_condominio_id_idx
  on public.delegaciones (condominio_id);

alter table public.clientes
  add column delegacion_id bigint;

alter table public.clientes
  add constraint clientes_delegacion_id_fkey
    foreign key (delegacion_id)
    references public.delegaciones(id)
    on update cascade
    on delete restrict;

alter table public.clientes
  add constraint clientes_delegacion_id_required
  check (delegacion_id is not null) not valid;

create index clientes_delegacion_id_idx
  on public.clientes (delegacion_id);

commit;
