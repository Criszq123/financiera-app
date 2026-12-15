import { useState } from 'react';
import type { FormEvent } from 'react';
import { Building2, Plus, X } from 'lucide-react';
import { createDelegacion } from '../services/delegaciones';
import type { Delegacion } from '../types/delegacion';

interface DelegacionesManagerProps {
  delegaciones: Delegacion[];
  cargando: boolean;
  errorCarga: string;
  onCreada: (delegacion: Delegacion) => void;
}

export function DelegacionesManager({
  delegaciones,
  cargando,
  errorCarga,
  onCreada,
}: DelegacionesManagerProps) {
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
      const nuevaDelegacion = await createDelegacion(nombre);
      onCreada(nuevaDelegacion);
      setNombre('');
      setMostrarFormulario(false);
      setMensaje(`Delegación "${nuevaDelegacion.nombre}" creada.`);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'No se pudo crear la delegación.'
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Delegaciones
          </h2>
          <p className="text-sm text-slate-500">
            Registra las delegaciones para asignarles clientes.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMostrarFormulario((mostrar) => !mostrar);
            setError('');
            setMensaje('');
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3.5 py-2 text-sm font-medium text-white transition-colors cursor-pointer"
        >
          {mostrarFormulario ? (
            <X className="h-4 w-4" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          {mostrarFormulario ? 'Cancelar' : 'Nueva delegación'}
        </button>
      </div>

      {mostrarFormulario && (
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-2"
        >
          <label htmlFor="nombre-delegacion" className="sr-only">
            Nombre de la delegación
          </label>
          <input
            id="nombre-delegacion"
            type="text"
            value={nombre}
            onChange={(event) => setNombre(event.target.value)}
            placeholder="Ej. Delegación Centro"
            maxLength={100}
            required
            autoFocus
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
          />
          <button
            type="submit"
            disabled={guardando}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 px-3.5 py-2 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {guardando ? 'Guardando...' : 'Guardar delegación'}
          </button>
        </form>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
      {errorCarga && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {errorCarga}
        </p>
      )}
      {mensaje && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
        >
          {mensaje}
        </p>
      )}

      {cargando ? (
        <p className="text-sm text-slate-500">Cargando delegaciones...</p>
      ) : delegaciones.length === 0 ? (
        <p className="text-sm text-slate-500">
          Aún no hay delegaciones registradas.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2" aria-label="Delegaciones registradas">
          {delegaciones.map((delegacion) => (
            <li
              key={delegacion.id}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-700"
            >
              <Building2 className="h-4 w-4 text-slate-500" />
              {delegacion.nombre}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

