import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Cliente, DatosCliente } from '../types/clientes';

interface RegistroCliente {
  id?: number | string | null;
  nombre?: unknown;
  monto?: unknown;
  interes?: unknown;
  fecha_pago?: unknown;
  delegacion_id?: number | string | null;
  delegacion?: {
    id?: number | string | null;
    nombre_delegacion?: unknown;
  } | null;
}

const COLUMNAS_CLIENTE =
  'id, nombre, monto, interes, fecha_pago, delegacion_id, delegacion:delegaciones!clientes_delegacion_id_fkey(id, nombre_delegacion)';

export async function getClientes(): Promise<Cliente[]> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase no está configurado define tus claves en .env.'
    );
  }

  const { data, error } = await supabase
    .from('clientes')
    .select(COLUMNAS_CLIENTE)
    .order('fecha_pago', { ascending: false });

  if (error) {
    throw new Error(`Error al consultar Supabase`);
  }

  return normalizarLista((data ?? []) as RegistroCliente[]);
}

function prepararDatosCliente(cliente: DatosCliente): DatosCliente {
  const datos = {
    nombre: cliente.nombre.trim(),
    monto: cliente.monto,
    interes: cliente.interes,
    fecha_pago: cliente.fecha_pago,
    delegacion_id: cliente.delegacion_id,
  };

  if (!datos.nombre) {
    throw new Error('Escribe el nombre del cliente.');
  }
  if (!Number.isFinite(datos.monto) || datos.monto < 0) {
    throw new Error('El monto debe ser un número mayor o igual a cero.');
  }
  if (
    !Number.isFinite(datos.interes) ||
    datos.interes < 0 ||
    datos.interes > 100
  ) {
    throw new Error('El interés debe estar entre 0 y 100.');
  }
  if (!datos.fecha_pago) {
    throw new Error('Selecciona la fecha de pago.');
  }
  if (
    !Number.isInteger(datos.delegacion_id) ||
    datos.delegacion_id <= 0
  ) {
    throw new Error('Selecciona una delegación.');
  }

  return datos;
}

export async function crearCliente(cliente: DatosCliente): Promise<Cliente> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase no está configurado. Define tus claves en .env.'
    );
  }

  const { data, error } = await supabase
    .from('clientes')
    .insert(prepararDatosCliente(cliente))
    .select(COLUMNAS_CLIENTE)
    .single();

  if (error) {
    throw new Error(`Error al crear el cliente: ${error.message}`);
  }

  if (!data) {
    throw new Error('Supabase no devolvió el cliente creado.');
  }

  return normalizarLista([data as RegistroCliente])[0];
}

export async function actualizarCliente(
  clienteId: number,
  cliente: DatosCliente
): Promise<Cliente> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase no está configurado. Define tus claves en .env.'
    );
  }

  const { data, error } = await supabase
    .from('clientes')
    .update(prepararDatosCliente(cliente))
    .eq('id', clienteId)
    .select(COLUMNAS_CLIENTE)
    .single();

  if (error) {
    throw new Error(`Error al actualizar el cliente: ${error.message}`);
  }

  if (!data) {
    throw new Error('No se encontró el cliente para actualizarlo.');
  }

  return normalizarLista([data as RegistroCliente])[0];
}

function normalizarLista(registros: readonly RegistroCliente[]): Cliente[] {
  return registros.map((item, index) => ({
    id:
      item.id !== null && item.id !== undefined
        ? Number(item.id) || index + 1
        : index + 1,
    nombre: String(item.nombre ?? '').trim(),
    monto: Number(item.monto) || 0,
    interes: Number(item.interes) || 0,
    fecha_pago: String(item.fecha_pago ?? '').trim(),
    delegacion_id:
      item.delegacion_id !== null && item.delegacion_id !== undefined
        ? Number(item.delegacion_id)
        : null,
    delegacion_nombre: String(item.delegacion?.nombre_delegacion ?? '').trim(),
  }));
}
