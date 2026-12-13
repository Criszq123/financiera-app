import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Cliente, DatosCliente } from '../types/clientes';

interface RegistroCliente {
  id?: number | string | null;
  nombre?: unknown;
  monto?: unknown;
  interes?: unknown;
  fecha_pago?: unknown;
  delegacion_nombre?: unknown;
}

export async function getClientes(): Promise<Cliente[]> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase no está configurado define tus claves en .env.'
    );
  }

  const { data, error } = await supabase
    .from('clientes')
    .select('id, nombre, monto, interes, fecha_pago, delegacion_nombre')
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
    delegacion_nombre: cliente.delegacion_nombre.trim(),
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
  if (!datos.delegacion_nombre) {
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
    .select('id, nombre, monto, interes, fecha_pago, delegacion_nombre')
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
    .select('id, nombre, monto, interes, fecha_pago, delegacion_nombre')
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
    delegacion_nombre: String(item.delegacion_nombre ?? '').trim(),
  }));
}
