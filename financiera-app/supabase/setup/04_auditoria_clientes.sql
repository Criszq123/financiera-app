begin;

create table if not exists public.auditoria_clientes (
  id bigint generated always as identity primary key,
  cliente_id bigint not null,
  operacion text not null check (operacion in ('INSERT', 'UPDATE', 'DELETE')),
  usuario_id uuid default auth.uid(),
  datos_anteriores jsonb,
  datos_nuevos jsonb,
  creado_en timestamptz not null default now()
);

create index if not exists auditoria_clientes_cliente_id_creado_en_idx
  on public.auditoria_clientes (cliente_id, creado_en desc);

create index if not exists auditoria_clientes_creado_en_idx
  on public.auditoria_clientes (creado_en desc);

commit;
