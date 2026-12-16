import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Cliente,
  DatosCliente,
  FiltrosClientes,
  OrdenClientes,
  ResultadoConsultaClientes,
} from '../types/clientes';

interface RegistroCliente {
  id?: number | string | null;
  nombre?: unknown;
  monto?: unknown;
  interes?: unknown;
  fecha_pago?: unknown;
  delegacion_id?: number | string | null;
  delegacion_nombre?: unknown;
  delegacion?: {
    id?: number | string | null;
    nombre_delegacion?: unknown;
  } | null;
}

interface RespuestaRpcClientes {
  items?: RegistroCliente[] | null;
  resumen?: {
    cantidad?: number | string | null;
    total_clientes?: number | string | null;
    suma_montos?: number | string | null;
    promedio_interes?: number | string | null;
    monto_promedio?: number | string | null;
  } | null;
  anios_disponibles?: unknown[] | null;
}

const COLUMNAS_CLIENTE =
  'id, nombre, monto, interes, fecha_pago, delegacion_id, delegacion:delegaciones!clientes_delegacion_id_fkey(id, nombre_delegacion)';

function parsearNumeroOpcional(valor: string): number | null {
  const limpio = valor.trim();
  if (!limpio) return null;
  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : null;
}

interface OpcionesPaginacion {
  limit?: number | null;
  offset?: number;
}

export async function consultarClientes(
  filtros: FiltrosClientes,
  orden: OrdenClientes,
  paginacion: OpcionesPaginacion = {}
): Promise<ResultadoConsultaClientes> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase no está configurado define tus claves en .env.'
    );
  }

  const { data, error } = await supabase.rpc('consultar_clientes', {
    p_busqueda: filtros.busqueda,
    p_monto_min: parsearNumeroOpcional(filtros.montoMin),
    p_monto_max: parsearNumeroOpcional(filtros.montoMax),
    p_rango_interes: filtros.rangoInteres,
    p_anio_pago: filtros.anioPago,
    p_orden_campo: orden.campo,
    p_orden_direccion: orden.direccion,
    p_limit: paginacion.limit ?? null,
    p_offset: paginacion.offset ?? 0,
  });

  if (error) {
    throw new Error(`Error al consultar Supabase: ${error.message}`);
  }

  const respuesta = (data ?? {}) as RespuestaRpcClientes;
  const resumen = respuesta.resumen ?? {};

  return {
    items: normalizarLista((respuesta.items ?? []) as RegistroCliente[]),
    resumen: {
      cantidad: Number(resumen.cantidad) || 0,
      totalClientes: Number(resumen.total_clientes) || 0,
      sumaMontos: Number(resumen.suma_montos) || 0,
      promedioInteres: Number(resumen.promedio_interes) || 0,
      montoPromedio: Number(resumen.monto_promedio) || 0,
    },
    aniosDisponibles: Array.isArray(respuesta.anios_disponibles)
      ? respuesta.anios_disponibles
          .map((anio) => String(anio ?? '').trim())
          .filter((anio) => /^\d{4}$/.test(anio))
      : [],
  };
}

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
    delegacion_nombre: String(
      item.delegacion_nombre ?? item.delegacion?.nombre_delegacion ?? ''
    ).trim(),
  }));
}
