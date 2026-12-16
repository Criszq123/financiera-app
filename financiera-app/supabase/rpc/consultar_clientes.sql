begin;

create or replace function public.consultar_clientes(
  p_busqueda text default '',
  p_monto_min numeric default null,
  p_monto_max numeric default null,
  p_rango_interes text default 'todos',
  p_anio_pago text default 'todos',
  p_orden_campo text default 'fecha_pago',
  p_orden_direccion text default 'desc',
  p_limit integer default null,
  p_offset integer default 0
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_busqueda text := lower(
    translate(
      coalesce(btrim(p_busqueda), ''),
      'ÁÉÍÓÚÜÑáéíóúüñ',
      'AEIOUUNaeiouun'
    )
  );
  v_rango_interes text := coalesce(nullif(btrim(p_rango_interes), ''), 'todos');
  v_anio_pago text := coalesce(nullif(btrim(p_anio_pago), ''), 'todos');
  v_orden_campo text := coalesce(nullif(btrim(p_orden_campo), ''), 'fecha_pago');
  v_orden_direccion text := case
    when lower(coalesce(p_orden_direccion, 'desc')) = 'asc' then 'asc'
    else 'desc'
  end;
  v_limit integer := case
    when p_limit is not null and p_limit > 0 then p_limit
    else null
  end;
  v_offset integer := greatest(coalesce(p_offset, 0), 0);
  v_total_clientes integer;
  v_anios_disponibles jsonb;
  v_resumen jsonb;
  v_items jsonb;
begin
  select
    count(*)::integer,
    coalesce(
      (
        select jsonb_agg(anio order by anio desc)
        from (
          select distinct to_char(c2.fecha_pago, 'YYYY') as anio
          from public.clientes as c2
          where c2.fecha_pago is not null
        ) as anios
      ),
      '[]'::jsonb
    )
  into v_total_clientes, v_anios_disponibles
  from public.clientes;

  with filtrados as (
    select
      c.id,
      c.nombre,
      c.monto,
      c.interes,
      c.fecha_pago,
      c.delegacion_id,
      coalesce(d.nombre_delegacion, '') as delegacion_nombre
    from public.clientes as c
    left join public.delegaciones as d
      on d.id = c.delegacion_id
    where
      (
        v_busqueda = ''
        or lower(
          translate(
            c.nombre,
            'ÁÉÍÓÚÜÑáéíóúüñ',
            'AEIOUUNaeiouun'
          )
        ) like '%' || v_busqueda || '%'
      )
      and (p_monto_min is null or c.monto >= p_monto_min)
      and (p_monto_max is null or c.monto <= p_monto_max)
      and (
        v_rango_interes = 'todos'
        or (v_rango_interes = 'bajo' and c.interes <= 4)
        or (v_rango_interes = 'medio' and c.interes > 4 and c.interes <= 5.5)
        or (v_rango_interes = 'alto' and c.interes > 5.5)
      )
      and (
        v_anio_pago = 'todos'
        or to_char(c.fecha_pago, 'YYYY') = v_anio_pago
      )
  ),
  ordenados as (
    select
      *,
      row_number() over (
        order by
          case when v_orden_campo = 'nombre' and v_orden_direccion = 'asc' then nombre end asc,
          case when v_orden_campo = 'nombre' and v_orden_direccion = 'desc' then nombre end desc,
          case when v_orden_campo = 'delegacion_nombre' and v_orden_direccion = 'asc' then delegacion_nombre end asc,
          case when v_orden_campo = 'delegacion_nombre' and v_orden_direccion = 'desc' then delegacion_nombre end desc,
          case when v_orden_campo = 'fecha_pago' and v_orden_direccion = 'asc' then fecha_pago end asc,
          case when v_orden_campo = 'fecha_pago' and v_orden_direccion = 'desc' then fecha_pago end desc,
          case when v_orden_campo = 'monto' and v_orden_direccion = 'asc' then monto end asc,
          case when v_orden_campo = 'monto' and v_orden_direccion = 'desc' then monto end desc,
          case when v_orden_campo = 'interes' and v_orden_direccion = 'asc' then interes end asc,
          case when v_orden_campo = 'interes' and v_orden_direccion = 'desc' then interes end desc,
          id desc
      ) as rn
    from filtrados
  ),
  paginados as (
    select *
    from ordenados
    order by rn
    limit v_limit
    offset v_offset
  )
  select
    jsonb_build_object(
      'cantidad', coalesce((select count(*)::integer from filtrados), 0),
      'total_clientes', coalesce(v_total_clientes, 0),
      'suma_montos', coalesce((select sum(monto) from filtrados), 0),
      'promedio_interes', coalesce((select avg(interes) from filtrados), 0),
      'monto_promedio', coalesce((select avg(monto) from filtrados), 0)
    ),
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'id', p.id,
            'nombre', p.nombre,
            'monto', p.monto,
            'interes', p.interes,
            'fecha_pago', to_char(p.fecha_pago, 'YYYY-MM-DD'),
            'delegacion_id', p.delegacion_id,
            'delegacion_nombre', p.delegacion_nombre
          )
          order by p.rn
        )
        from paginados as p
      ),
      '[]'::jsonb
    )
  into v_resumen, v_items;

  return jsonb_build_object(
    'items', v_items,
    'resumen', v_resumen,
    'anios_disponibles', v_anios_disponibles
  );
end;
$$;

revoke all on function public.consultar_clientes(
  text,
  numeric,
  numeric,
  text,
  text,
  text,
  text,
  integer,
  integer
) from anon, public;

grant execute on function public.consultar_clientes(
  text,
  numeric,
  numeric,
  text,
  text,
  text,
  text,
  integer,
  integer
) to authenticated;

commit;
