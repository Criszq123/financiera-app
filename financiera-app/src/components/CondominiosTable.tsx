import { AlertCircle, RefreshCw, SearchX } from 'lucide-react';
import { formatearMoneda } from '../utils/formatters';
import type { ResumenCondominioDelegacion } from '../types/condominio';

interface CondominiosTableProps {
  resumen: ResumenCondominioDelegacion[];
  cargando: boolean;
  error: string;
  onReintentar: () => Promise<void>;
}

export function CondominiosTable({
  resumen,
  cargando,
  error,
  onReintentar,
}: CondominiosTableProps) {
  if (cargando) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
        <RefreshCw className="mr-2 inline h-4 w-4 animate-spin text-emerald-700" />
        Consultando los condominios...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-white p-8 text-center">
        <AlertCircle className="mx-auto mb-3 h-6 w-6 text-rose-600" />
        <h2 className="text-base font-semibold text-slate-900">
          No se pudo cargar el resumen de condominios
        </h2>
        <p role="alert" className="mt-1 text-sm text-slate-600">
          {error}
        </p>
        <button
          type="button"
          onClick={onReintentar}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
        >
          <RefreshCw className="h-4 w-4" />
          Reintentar
        </button>
      </div>
    );
  }

  if (resumen.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <SearchX className="mx-auto mb-3 h-6 w-6 text-slate-500" />
        <h2 className="text-base font-semibold text-slate-900">
          Aún no hay delegaciones vinculadas a condominios
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Cuando una delegación tenga un condominio asignado, sus clientes y
          totales aparecerán aquí.
        </p>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 px-4 py-3 sm:px-6">
        <h2 className="text-base font-semibold text-slate-900">
          Resumen por delegación
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          El pago total incluye el interés calculado por cliente.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80">
              <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600 sm:px-6">
                Condominio
              </th>
              <th scope="col" className="px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600 sm:px-6">
                Delegación
              </th>
              <th scope="col" className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 sm:px-6">
                Clientes
              </th>
              <th scope="col" className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 sm:px-6">
                Préstamo
              </th>
              <th scope="col" className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-600 sm:px-6">
                Pago total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {resumen.map((fila) => (
              <tr
                key={`${fila.condominio_id}-${fila.delegacion_id}`}
                className="hover:bg-slate-50/80"
              >
                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900 sm:px-6">
                  {fila.condominio}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-slate-700 sm:px-6">
                  {fila.delegacion}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-slate-700 sm:px-6">
                  {fila.numero_clientes.toLocaleString('es-MX')}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-slate-700 sm:px-6">
                  {formatearMoneda(fila.prestamo_total)}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums text-slate-900 sm:px-6">
                  {formatearMoneda(fila.pago_total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
