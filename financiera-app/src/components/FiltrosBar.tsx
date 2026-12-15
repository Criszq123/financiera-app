import { RotateCcw, Search, X } from 'lucide-react';
import type { FiltrosClientes } from '../types/clientes';

interface FiltrosBarProps {
  filtros: FiltrosClientes;
  aniosPagoDisponibles: string[];
  hayFiltrosActivos: boolean;
  onChange: (filtros: FiltrosClientes) => void;
  onLimpiar: () => void;
}

export function FiltrosBar({
  filtros,
  aniosPagoDisponibles,
  hayFiltrosActivos,
  onChange,
  onLimpiar,
}: FiltrosBarProps) {
  function actualizar(campo: keyof FiltrosClientes, valor: string): void {
    onChange({ ...filtros, [campo]: valor });
  }

  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4">
      {/* Búsqueda principal por nombre */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filtros.busqueda}
            onChange={(e) => actualizar('busqueda', e.target.value)}
            placeholder="Buscar cliente por nombre (ej. Garoz, García, Sofía)..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
          />
          {filtros.busqueda && (
            <button
              type="button"
              onClick={() => actualizar('busqueda', '')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {hayFiltrosActivos && (
          <button
            type="button"
            onClick={onLimpiar}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Filtros secundarios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Monto mínimo */}
        <div>
          <label
            htmlFor="filtro-monto-min"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Monto mínimo (MXN)
          </label>
          <input
            id="filtro-monto-min"
            type="number"
            min="0"
            step="1000"
            value={filtros.montoMin}
            onChange={(e) => actualizar('montoMin', e.target.value)}
            placeholder="Ej. 15000"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 tabular-nums"
          />
        </div>

        {/* Monto máximo */}
        <div>
          <label
            htmlFor="filtro-monto-max"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Monto máximo (MXN)
          </label>
          <input
            id="filtro-monto-max"
            type="number"
            min="0"
            step="1000"
            value={filtros.montoMax}
            onChange={(e) => actualizar('montoMax', e.target.value)}
            placeholder="Ej. 60000"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 tabular-nums"
          />
        </div>

        {/* Rango de tasa de interés */}
        <div>
          <label
            htmlFor="filtro-interes"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Tasa de interés
          </label>
          <select
            id="filtro-interes"
            value={filtros.rangoInteres}
            onChange={(e) => actualizar('rangoInteres', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
          >
            <option value="todos">Todas las tasas</option>
            <option value="bajo">Hasta 4.0%</option>
            <option value="medio">4.1% – 5.5%</option>
            <option value="alto">Más de 5.5%</option>
          </select>
        </div>

        {/* Año de pago */}
        <div>
          <label
            htmlFor="filtro-anio-pago"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Año de pago
          </label>
          <select
            id="filtro-anio-pago"
            value={filtros.anioPago}
            onChange={(e) => actualizar('anioPago', e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
          >
            <option value="todos">Todos los años</option>
            {aniosPagoDisponibles.map((anio) => (
              <option key={anio} value={anio}>
                {anio}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
