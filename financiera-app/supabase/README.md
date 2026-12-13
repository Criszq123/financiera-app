# Scripts de Supabase

## Organización

- `setup/01_clientes.sql`: crea la tabla base de clientes.
- `setup/02_condominios.sql`: crea la tabla de condominios.
- `setup/03_delegaciones.sql`: crea delegaciones, las relaciona con condominios por nombre y agrega su referencia por nombre a clientes.
- `seeds/clientes_ejemplo.sql`: agrega datos de ejemplo; es opcional.
- `policies/clientes.sql`: políticas de lectura, inserción y edición de todos los campos del cliente.
- `policies/delegaciones.sql`: políticas de lectura e inserción para delegaciones y permiso para asignarlas a un condominio.
- `policies/condominios.sql`: políticas de lectura e inserción para condominios.
- `views/vista_condominio_delegaciones.sql`: resumen con una fila por delegación del condominio, con clientes, préstamos e intereses calculados.

## Orden para una base nueva

1. Ejecuta `setup/01_clientes.sql`.
2. Opcionalmente, carga `seeds/clientes_ejemplo.sql` antes de agregar la delegación requerida.
3. Ejecuta `setup/02_condominios.sql`.
4. Ejecuta `setup/03_delegaciones.sql`.
5. Aplica las políticas de las tablas que creaste. Puedes volver a ejecutar `policies/clientes.sql` para actualizar los permisos de edición y `policies/delegaciones.sql` para habilitar la asignación de delegaciones a condominios.
6. Después de crear las tablas y su relación, ejecuta `views/vista_condominio_delegaciones.sql`.

Los scripts contienen el esquema actual del producto. No se ejecutan automáticamente y los scripts de `setup/` no deben volver a aplicarse sobre tablas que ya existen. `policies/delegaciones.sql` y `policies/clientes.sql` se pueden volver a ejecutar para actualizar sus permisos; `policies/condominios.sql` debe ejecutarse solo si sus políticas aún no existen.
