import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Delegacion } from '../types/delegacion';

interface RegistroDelegacion {
  id: number;
  nombre_delegacion: string;
  condominio_nombre: string | null;
}

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase no está configurado. Define tus claves en .env.'
    );
  }
  return supabase;
}

export async function getDelegaciones(): Promise<Delegacion[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('delegaciones')
    .select('id, nombre_delegacion, condominio_nombre')
    .order('nombre_delegacion', { ascending: true });

  if (error) {
    throw new Error(`Error al consultar delegaciones: ${error.message}`);
  }

  return ((data ?? []) as RegistroDelegacion[]).map((delegacion) => ({
    id: Number(delegacion.id),
    nombre: String(delegacion.nombre_delegacion).trim(),
    condominio_nombre: delegacion.condominio_nombre,
  }));
}

export async function createDelegacion(nombre: string): Promise<Delegacion> {
  const cleanNombre = nombre.trim();
  if (!cleanNombre) {
    throw new Error('Escribe el nombre de la delegación.');
  }

  const client = requireSupabase();
  const { data, error } = await client
    .from('delegaciones')
    .insert({ nombre_delegacion: cleanNombre })
    .select('id, nombre_delegacion, condominio_nombre')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('Ya existe una delegación con ese nombre.');
    }
    throw new Error(`Error al crear la delegación: ${error.message}`);
  }

  if (!data) {
    throw new Error('Supabase no devolvió la delegación creada.');
  }

  const registro = data as RegistroDelegacion;
  return {
    id: Number(registro.id),
    nombre: String(registro.nombre_delegacion).trim(),
    condominio_nombre: registro.condominio_nombre,
  };
}

export async function asignarDelegacionACondominio(
  delegacionId: number,
  nombreCondominio: string
): Promise<Delegacion> {
  if (!Number.isInteger(delegacionId) || delegacionId <= 0) {
    throw new Error('Selecciona una delegación válida.');
  }

  const nombreLimpio = nombreCondominio.trim();
  if (!nombreLimpio) {
    throw new Error('Selecciona un condominio válido.');
  }

  const client = requireSupabase();
  const { data, error } = await client
    .from('delegaciones')
    .update({ condominio_nombre: nombreLimpio })
    .eq('id', delegacionId)
    .is('condominio_nombre', null)
    .select('id, nombre_delegacion, condominio_nombre')
    .maybeSingle();

  if (error) {
    if (error.code === '23503') {
      throw new Error('El condominio seleccionado ya no existe.');
    }
    throw new Error(`Error al asignar la delegación: ${error.message}`);
  }

  if (!data) {
    throw new Error(
      'La delegación ya está asignada a un condominio o ya no está disponible. Actualiza la lista e inténtalo de nuevo.'
    );
  }

  const delegacion = data as RegistroDelegacion;
  return {
    id: Number(delegacion.id),
    nombre: String(delegacion.nombre_delegacion).trim(),
    condominio_nombre: delegacion.condominio_nombre,
  };
}
