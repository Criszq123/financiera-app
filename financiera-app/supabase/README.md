# Scripts de Supabase

## Organización

- `setup/01_clientes.sql`: crea la tabla base de clientes.
- `setup/02_condominios.sql`: crea la tabla de condominios.
- `setup/03_delegaciones.sql`: crea delegaciones y relaciona clientes y condominios mediante sus IDs.
- `setup/04_auditoria_clientes.sql`: crea la tabla `auditoria_clientes` y sus índices para guardar el historial de cambios sobre clientes.
- `seeds/clientes_ejemplo.sql`: agrega datos de ejemplo; es opcional.
- `policies/clientes.sql`: políticas de lectura, inserción y edición de todos los campos del cliente.
- `policies/delegaciones.sql`: políticas de lectura e inserción para delegaciones y permiso para asignarlas a un condominio mediante ID.
- `policies/condominios.sql`: políticas de lectura e inserción para condominios.
- `policies/auditoria_clientes.sql`: habilita RLS y lectura (`SELECT`) sobre `auditoria_clientes` para usuarios autenticados (sin permisos de escritura directa desde el cliente).
- `views/vista_condominio_delegaciones.sql`: resumen con una fila por delegación del condominio, con clientes, préstamos e intereses calculados.
- `rpc/consultar_clientes.sql`: función RPC para filtrar, ordenar, paginar y calcular métricas de clientes directamente en PostgreSQL.
- `triggers/normalizar_nombres.sql`: triggers `BEFORE INSERT OR UPDATE` para limpiar espacios en `clientes`, `condominios` y `delegaciones`.
- `triggers/auditoria_clientes.sql`: función y trigger `AFTER INSERT OR UPDATE OR DELETE` sobre `clientes` que registra cada cambio en `auditoria_clientes` (requiere haber ejecutado antes `setup/04_auditoria_clientes.sql`).

## Orden para una base nueva

1. Ejecuta `setup/01_clientes.sql`.
2. Opcionalmente, carga `seeds/clientes_ejemplo.sql` antes de agregar la delegación requerida.
3. Ejecuta `setup/02_condominios.sql`.
4. Ejecuta `setup/03_delegaciones.sql`.
5. Ejecuta `setup/04_auditoria_clientes.sql`.
6. Aplica las políticas de las tablas que creaste: `policies/clientes.sql`, `policies/condominios.sql`, `policies/delegaciones.sql` y `policies/auditoria_clientes.sql`. Puedes volver a ejecutar `policies/clientes.sql`, `policies/delegaciones.sql` y `policies/auditoria_clientes.sql` para actualizar sus permisos.
7. Después de crear las tablas, su relación y sus políticas, ejecuta `views/vista_condominio_delegaciones.sql`, `rpc/consultar_clientes.sql`, `triggers/normalizar_nombres.sql` y `triggers/auditoria_clientes.sql`.

Los scripts contienen el esquema actual del producto. No se ejecutan automáticamente y los scripts de `setup/` no deben volver a aplicarse sobre tablas que ya existen (`04_auditoria_clientes.sql` usa `if not exists`, pero igual conviene correrlo una sola vez al crear la tabla). `policies/delegaciones.sql`, `policies/clientes.sql` y `policies/auditoria_clientes.sql`, así como `views/`, `rpc/` y `triggers/`, se pueden volver a ejecutar de forma segura para actualizar definiciones o permisos.
