# Scripts de Supabase

## Organización

- `setup/01_clientes.sql`: tabla base de `clientes`.
- `setup/02_condominios.sql`: tabla de `condominios`.
- `setup/03_delegaciones.sql`: tabla de `delegaciones` y relaciones con `clientes` y `condominios`.
- `setup/04_auditoria_clientes.sql`: tabla `auditoria_clientes` e índices de historial.
- `seeds/clientes_ejemplo.sql`: datos iniciales de ejemplo (opcional).
- `seeds/clientes_masivo.sql`: carga masiva de clientes para pruebas (opcional).
- `policies/clientes.sql`: RLS de lectura, inserción y edición para `clientes`.
- `policies/delegaciones.sql`: RLS de lectura, inserción y asignación de condominio para `delegaciones`.
- `policies/condominios.sql`: RLS de lectura e inserción para `condominios`.
- `policies/auditoria_clientes.sql`: RLS de solo lectura (`SELECT`) para `auditoria_clientes`.
- `views/vista_condominio_delegaciones.sql`: resumen por delegación del condominio (clientes, préstamos e intereses).
- `rpc/consultar_clientes.sql`: función RPC para filtrar, ordenar, paginar y calcular métricas de `clientes`.
- `triggers/normalizar_nombres.sql`: triggers `BEFORE INSERT OR UPDATE` para limpiar espacios en nombres.
- `triggers/auditoria_clientes.sql`: función y trigger `AFTER INSERT OR UPDATE OR DELETE` para registrar cambios en `auditoria_clientes`.

## Orden para una base nueva

1. Ejecuta `setup/01_clientes.sql`.
2. Opcionalmente, carga `seeds/clientes_ejemplo.sql` antes de exigir `delegacion_id`.
3. Ejecuta `setup/02_condominios.sql`, `setup/03_delegaciones.sql` y `setup/04_auditoria_clientes.sql`.
4. Aplica las políticas en `policies/`: `clientes.sql`, `condominios.sql`, `delegaciones.sql` y `auditoria_clientes.sql`.
5. Ejecuta `views/vista_condominio_delegaciones.sql`, `rpc/consultar_clientes.sql`, `triggers/normalizar_nombres.sql` y `triggers/auditoria_clientes.sql`.
6. Opcionalmente, carga `seeds/clientes_masivo.sql` si necesitas volumen de prueba (requiere al menos una delegación).

Los scripts no se ejecutan automáticamente. `setup/` debe correr solo al crear las tablas; `policies/` (salvo `condominios.sql` si ya existen), `views/`, `rpc/` y `triggers/` pueden re-ejecutarse para actualizar definiciones o permisos.
