begin;

-- Cambia 500 por la cantidad de clientes de prueba que quieras generar (ej. 100, 500, 5000)
with params as (
  select 25000 as cantidad
),
delegaciones_disponibles as (
  select
    id,
    row_number() over (order by id) as rn,
    count(*) over () as total
  from public.delegaciones
),
nombres as (
  select array[
    'Ana', 'Luis', 'María', 'Carlos', 'Sofía', 'Jorge', 'Valentina', 'Miguel',
    'Camila', 'Diego', 'Fernanda', 'Andrés', 'Daniela', 'Ricardo', 'Paola',
    'Emilio', 'Ximena', 'Gabriel', 'Natalia', 'Óscar', 'Renata', 'Pablo',
    'Regina', 'Hugo', 'Elena', 'Mateo', 'Lucía', 'Iván', 'Julia', 'Tomás'
  ] as lista
),
apellidos as (
  select array[
    'García', 'Hernández', 'López', 'Martínez', 'Rodríguez', 'Pérez', 'Sánchez',
    'Ramírez', 'Cruz', 'Flores', 'Gómez', 'Díaz', 'Torres', 'Vargas', 'Castro',
    'Ortiz', 'Reyes', 'Morales', 'Jiménez', 'Ruiz', 'Mendoza', 'Álvarez',
    'Romero', 'Navarro', 'Castillo', 'Delgado', 'Ortega', 'Rojas', 'Medina', 'Vega'
  ] as lista
),
serie as (
  select
    gs as n,
    n_arr.lista[1 + ((gs - 1) % array_length(n_arr.lista, 1))] as nombre_pila,
    a_arr.lista[1 + (((gs - 1) / array_length(n_arr.lista, 1)) % array_length(a_arr.lista, 1))] as apellido
  from params
  cross join generate_series(1, (select cantidad from params)) as gs
  cross join nombres as n_arr
  cross join apellidos as a_arr
)
insert into public.clientes (nombre, monto, interes, fecha_pago, delegacion_id)
select
  s.nombre_pila || ' ' || s.apellido || ' #' || s.n as nombre,
  round((5000 + ((s.n * 1373) % 75000))::numeric, 2) as monto,
  round((2.50 + (((s.n * 17) % 70) / 10.0))::numeric, 2) as interes,
  (date '2025-01-01' + ((s.n * 7) % 1095))::date as fecha_pago,
  (
    select d.id
    from delegaciones_disponibles as d
    where d.rn = 1 + ((s.n - 1) % d.total)
    limit 1
  ) as delegacion_id
from serie as s;

commit;
