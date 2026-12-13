begin;

create table public.clientes (
  id bigint generated always as identity primary key,
  nombre text not null check (btrim(nombre) <> ''),
  monto numeric(12, 2) not null check (monto >= 0),
  interes numeric(5, 2) not null check (interes >= 0 and interes <= 100),
  fecha_pago date not null
);

commit;
