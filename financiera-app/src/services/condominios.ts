import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Condominio,
  ResumenCondominioDelegacion,
} from '../types/condominio';

interface RegistroResumenCondominio {
  condominio_id: number | string;
  condominio: string;
  delegacion_id: number | string;
  delegacion: string;
  numero_clientes: number | string;
  prestamo_total: number | string;
  interes_total: number | string;
  pago_total: number | string;
}

interface RegistroCondominio {
  id: number | string;
  nombre_condominio: string;
}

interface RegistroCondominioLista {
  id: number | string;
  nombre_condominio: string;
}

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase no está configurado. Define tus claves en .env.'
    );
  }
  return supabase;
}

export async function getResumenCondominios(): Promise<
  ResumenCondominioDelegacion[]
> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('vista_condominio_delegaciones')
    .select(
      'condominio_id, condominio, delegacion_id, delegacion, numero_clientes, prestamo_total, interes_total, pago_total'
    )
    .order('condominio', { ascending: true })
    .order('delegacion', { ascending: true });

  if (error) {
    throw new Error(`Error al consultar el resumen de condominios: ${error.message}`);
  }

  return ((data ?? []) as RegistroResumenCondominio[]).map((registro) => ({
    condominio_id: Number(registro.condominio_id),
    condominio: String(registro.condominio),
    delegacion_id: Number(registro.delegacion_id),
    delegacion: String(registro.delegacion),
    numero_clientes: Number(registro.numero_clientes),
    prestamo_total: Number(registro.prestamo_total),
    interes_total: Number(registro.interes_total),
    pago_total: Number(registro.pago_total),
  }));
}

export async function getCondominios(): Promise<Condominio[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('condominios')
    .select('id, nombre_condominio')
    .order('nombre_condominio', { ascending: true });

  if (error) {
    throw new Error(`Error al consultar condominios: ${error.message}`);
  }

  return ((data ?? []) as RegistroCondominioLista[]).map((condominio) => ({
    id: Number(condominio.id),
    nombre: String(condominio.nombre_condominio).trim(),
  }));
}

export async function createCondominio(nombre: string): Promise<Condominio> {
  const nombreLimpio = nombre.trim();
  if (!nombreLimpio) {
    throw new Error('Escribe el nombre del condominio.');
  }

  const client = requireSupabase();
  const { data, error } = await client
    .from('condominios')
    .insert({ nombre_condominio: nombreLimpio })
    .select('id, nombre_condominio')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('Ya existe un condominio con ese nombre.');
    }
    throw new Error(`Error al crear el condominio: ${error.message}`);
  }

  if (!data) {
    throw new Error('Supabase no devolvió el condominio creado.');
  }

  const condominio = data as RegistroCondominio;
  return {
    id: Number(condominio.id),
    nombre: String(condominio.nombre_condominio).trim(),
  };
}
