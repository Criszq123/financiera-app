import { useState } from 'react';
import type { FormEvent } from 'react';
import { Building2, Plus, X } from 'lucide-react';
import { obtenerMensajeError } from '../utils/errors';
import type { Condominio } from '../types/condominio';

interface CondominioCreatorProps {
  onCrear: (nombre: string) => Promise<Condominio>;
}

export function CondominioCreator({ onCrear }: CondominioCreatorProps) {
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nombre, setNombre] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setMensaje('');
    setGuardando(true);

    try {
      const condominio = await onCrear(nombre);
      setNombre('');
      setMostrarFormulario(false);
      setMensaje(`Condominio "${condominio.nombre}" creado.`);
    } catch (err: unknown) {
      setError(obtenerMensajeError(err, 'No se pudo crear el condominio.'));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Condominios
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Crea condominios y asígnales sus delegaciones.
          </p>
        </div>
        <button
          type="button"
          disabled={guardando}
          aria-expanded={mostrarFormulario}
          aria-controls="formulario-condominio"
          onClick={() => {
            setMostrarFormulario((mostrar) => !mostrar);
            setError('');
            setMensaje('');
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mostrarFormulario ? (
            <X className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {mostrarFormulario ? 'Cancelar' : 'Crear condominio'}
        </button>
      </div>

      {mostrarFormulario && (
        <form
          id="formulario-condominio"
          onSubmit={handleSubmit}
          className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row"
        >
          <label htmlFor="nombre-condominio" className="sr-only">
            Nombre del condominio
          </label>
          <input
            id="nombre-condominio"
            type="text"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            placeholder="Ej. Condominio Centro"
            maxLength={100}
            required
            autoFocus
            disabled={guardando}
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={guardando || !nombre.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Building2 className="h-4 w-4" />
            {guardando ? 'Guardando...' : 'Guardar condominio'}
          </button>
        </form>
      )}

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
      {mensaje && (
        <p
          role="status"
          className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
        >
          {mensaje}
        </p>
      )}
    </section>
  );
}
