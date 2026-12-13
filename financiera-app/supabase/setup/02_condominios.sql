begin;

create table public.condominios (
  id bigint generated always as identity primary key,
  nombre_condominio text not null unique check (btrim(nombre_condominio) <> '')
);

commit;
