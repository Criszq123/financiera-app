begin;

create or replace view public.vista_condominio_delegaciones
with (security_invoker = true)
as
select
  co.id as condominio_id,
  co.nombre_condominio as condominio,
  d.id as delegacion_id,
  d.nombre_delegacion as delegacion,
  count(c.id)::integer as numero_clientes,
  coalesce(sum(c.monto), 0) as prestamo_total,
  coalesce(sum(c.monto * c.interes / 100.0), 0) as interes_total,
  coalesce(sum(c.monto + c.monto * c.interes / 100.0), 0) as pago_total
from public.condominios as co
join public.delegaciones as d
  on d.condominio_nombre = co.nombre_condominio
left join public.clientes as c
  on c.delegacion_nombre = d.nombre_delegacion
group by
  co.id,
  co.nombre_condominio,
  d.id,
  d.nombre_delegacion;

grant select on public.vista_condominio_delegaciones to authenticated;

commit;
