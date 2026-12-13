import type { SupabaseClient, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface CredencialesAdmin {
  email: string;
  password: string;
}

function requireSupabase(): SupabaseClient {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase no está configurado. Define tus claves en .env.'
    );
  }
  return supabase;
}

export async function getCurrentSession(): Promise<User | null> {
  const client = requireSupabase();
  const { data, error } = await client.auth.getSession();
  if (error) {
    throw new Error(`Error al verificar sesión: ${error.message}`);
  }
  return data.session?.user ?? null;
}

export function subscribeAuthChanges(
  onUserChange: (user: User | null) => void
): () => void {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    onUserChange(session?.user ?? null);
  });

  return () => subscription.unsubscribe();
}

export async function signInAdmin({
  email,
  password,
}: CredencialesAdmin): Promise<User> {
  const client = requireSupabase();
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    throw new Error('Ingresa el correo del administrador.');
  }

  const { data, error } = await client.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });

  if (error) {
    if (error.message.toLowerCase().includes('invalid login credentials')) {
      throw new Error('Correo o contraseña incorrectos.');
    }
    throw new Error(error.message);
  }

  if (!data.user) {
    throw new Error('No se pudo iniciar sesión.');
  }

  return data.user;
}

export async function signOutAdmin(): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) {
    throw new Error(`Error al cerrar sesión: ${error.message}`);
  }
}
