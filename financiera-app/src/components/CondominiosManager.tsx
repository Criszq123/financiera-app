import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  Building2,
  Check,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import { obtenerMensajeError } from '../utils/errors';
import type { Condominio } from '../types/condominio';
import type { Delegacion } from '../types/delegacion';

const CLASE_SELECT =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600';

interface CondominiosManagerProps {
  condominios: Condominio[];
  delegaciones: Delegacion[];
  cargando: boolean;
  cargandoDelegaciones: boolean;
  error: string;
  errorDelegaciones: string;
  onAsignar: (
    delegacionId: number,
    condominioId: number
  ) => Promise<Delegacion>;
  onReintentar: () => Promise<void>;
}

export function CondominiosManager({
  condominios,
  delegaciones,
  cargando,
  cargandoDelegaciones,
  error,
  errorDelegaciones,
  onAsignar,
  onReintentar,
}: CondominiosManagerProps) {
  const [condominioAbierto, setCondominioAbierto] = useState<number | null>(
    null
  );
  const [delegacionSeleccionada, setDelegacionSeleccionada] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorAsignacion, setErrorAsignacion] = useState('');
  const [mensaje, setMensaje] = useState('');

  const delegacionesDisponibles = delegaciones.filter(
    (delegacion) => delegacion.condominio_id === null
  );

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
    condominio: Condominio
  ): Promise<void> {
    event.preventDefault();
    setErrorAsignacion('');
    setMensaje('');

    const delegacion = delegacionesDisponibles.find(
      (item) => item.id === Number(delegacionSeleccionada)
    );
    if (!delegacion) {
      setErrorAsignacion('Selecciona una delegación disponible.');
      return;
    }

    setGuardando(true);
    try {
      await onAsignar(delegacion.id, condominio.id);
      setDelegacionSeleccionada('');
      setMensaje(
        `La delegación "${delegacion.nombre}" quedó asignada a "${condominio.nombre}".`
      );
    } catch (err: unknown) {
      setErrorAsignacion(
        obtenerMensajeError(
          err,
          'No se pudo asignar la delegación al condominio.'
        )
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-slate-900">
          Condominios registrados
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Selecciona un condominio para asignarle una delegación.
        </p>
      </div>

      {cargando ? (
        <p className="p-5 text-sm text-slate-500">
          <RefreshCw className="mr-2 inline h-4 w-4 animate-spin text-emerald-700" />
          Cargando condominios...
        </p>
      ) : error ? (
        <div className="p-5">
          <p role="alert" className="text-sm text-rose-700">
            {error}
          </p>
          <button
            type="button"
            onClick={onReintentar}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            <RefreshCw className="h-4 w-4" />
            Reintentar
          </button>
        </div>
      ) : condominios.length === 0 ? (
        <p className="p-5 text-sm text-slate-500">
          Aún no hay condominios. Crea uno arriba para comenzar.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {condominios.map((condominio) => {
            const abierto = condominioAbierto === condominio.id;
            const delegacionesAsignadas = delegaciones.filter(
              (delegacion) => delegacion.condominio_id === condominio.id
            );
            const disponibles = delegacionesDisponibles.length > 0;
            const panelId = `asignar-delegacion-${condominio.id}`;

            return (
              <li key={condominio.id}>
                <button
                  type="button"
                  aria-expanded={abierto}
                  aria-controls={panelId}
                  onClick={() => {
                    setCondominioAbierto(abierto ? null : condominio.id);
                    setDelegacionSeleccionada('');
                    setErrorAsignacion('');
                    setMensaje('');
                  }}
                  className="flex w-full items-center gap-3 px-4 py-4 text-left hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-600 sm:px-6"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-900">
                      {condominio.nombre}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {delegacionesAsignadas.length === 1
                        ? '1 delegación asignada'
                        : `${delegacionesAsignadas.length} delegaciones asignadas`}
                    </span>
                  </span>
                  <span className="text-sm font-medium text-emerald-700">
                    {abierto ? 'Cerrar' : 'Asignar delegación'}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${abierto ? 'rotate-180' : ''
                      }`}
                  />
                </button>

                {abierto && (
                  <div
                    id={panelId}
                    className="space-y-4 border-t border-slate-100 bg-slate-50/60 px-4 py-4 sm:px-6"
                  >
                    {delegacionesAsignadas.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold text-slate-600">
                          Delegaciones asignadas
                        </h3>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {delegacionesAsignadas.map((delegacion) => (
                            <li
                              key={delegacion.id}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200"
                            >
                              <Check className="h-3.5 w-3.5 text-emerald-700" />
                              {delegacion.nombre}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {errorDelegaciones ? (
                      <p role="alert" className="text-sm text-rose-700">
                        {errorDelegaciones}
                      </p>
                    ) : cargandoDelegaciones ? (
                      <p className="text-sm text-slate-500">
                        Cargando delegaciones...
                      </p>
                    ) : disponibles ? (
                      <form
                        onSubmit={(event) => handleSubmit(event, condominio)}
                        className="flex flex-col gap-2 sm:flex-row sm:items-end"
                      >
                        <div className="flex-1">
                          <label
                            htmlFor={`delegacion-condominio-${condominio.id}`}
                            className="mb-1 block text-sm font-medium text-slate-700"
                          >
                            Delegación sin asignar
                          </label>
                          <select
                            id={`delegacion-condominio-${condominio.id}`}
                            value={delegacionSeleccionada}
                            onChange={(event) =>
                              setDelegacionSeleccionada(event.target.value)
                            }
                            disabled={guardando}
                            className={CLASE_SELECT}
                          >
                            <option value="">Selecciona una delegación</option>
                            {delegacionesDisponibles.map((delegacion) => (
                              <option
                                key={delegacion.id}
                                value={delegacion.id}
                              >
                                {delegacion.nombre}
                              </option>
                            ))}
                          </select>
                        </div>
                        <button
                          type="submit"
                          disabled={guardando || !delegacionSeleccionada}
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Check className="h-4 w-4" />
                          {guardando ? 'Asignando...' : 'Asignar'}
                        </button>
                      </form>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No hay delegaciones sin asignar.
                      </p>
                    )}

                    {errorAsignacion && (
                      <p
                        role="alert"
                        className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
                      >
                        {errorAsignacion}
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
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
