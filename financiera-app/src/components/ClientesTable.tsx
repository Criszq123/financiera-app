import { useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  RefreshCw,
  SearchX,
} from 'lucide-react';
import { ClienteFormModal } from './ClienteFormModal.tsx';
import { formatearFecha, formatearMoneda, formatearPorcentaje } from '../utils/formatters';
import type { Cliente, DatosCliente, OrdenClientes } from '../types/clientes';
import type { Delegacion } from '../types/delegacion';

interface ClientesTableProps {
  clientes: Cliente[];
  delegaciones: Delegacion[];
  cargando: boolean;
  error: string;
  orden: OrdenClientes;
  onOrdenar: (campo: keyof Cliente) => void;
  onCrearCliente: (datos: DatosCliente) => Promise<Cliente>;
  onActualizarCliente: (
    clienteId: number,
    datos: DatosCliente
  ) => Promise<Cliente>;
  onReintentar: () => Promise<void>;
  onLimpiarFiltros: () => void;
  hayFiltrosActivos: boolean;
  pagina: number;
  porPagina: number;
  totalPaginas: number;
  totalFiltrados: number;
  onCambiarPagina: (pagina: number) => void;
  onCambiarPorPagina: (porPagina: number) => void;
}

const COLUMNAS: { campo: keyof Cliente; etiqueta: string }[] = [
  { campo: 'nombre', etiqueta: 'Cliente' },
  { campo: 'monto', etiqueta: 'Monto' },
  { campo: 'interes', etiqueta: 'Interés' },
  { campo: 'fecha_pago', etiqueta: 'Fecha de pago' },
  { campo: 'delegacion_nombre', etiqueta: 'Delegación' },
];

export function ClientesTable({
  clientes,
  delegaciones,
  cargando,
  error,
  orden,
  onOrdenar,
  onCrearCliente,
  onActualizarCliente,
  onReintentar,
  onLimpiarFiltros,
  hayFiltrosActivos,
  pagina,
  porPagina,
  totalPaginas,
  totalFiltrados,
  onCambiarPagina,
  onCambiarPorPagina,
}: ClientesTableProps) {
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState('');

  function abrirCrear() {
    setErrorGuardado('');
    setClienteEditando(null);
    setMostrarFormulario(true);
  }

  function abrirEditar(cliente: Cliente): void {
    setErrorGuardado('');
    setClienteEditando(cliente);
    setMostrarFormulario(true);
  }

  async function guardarCliente(datos: DatosCliente): Promise<Cliente> {
    if (clienteEditando) {
      return onActualizarCliente(clienteEditando.id, datos);
    }
    return onCrearCliente(datos);
  }

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Clientes</h2>
            <p className="mt-1 text-sm text-slate-500">
              Consulta, registra y edita los clientes de la cartera.
            </p>
          </div>
          <button
            type="button"
            onClick={abrirCrear}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Nuevo cliente
          </button>
        </div>

        {errorGuardado && (
          <p
            role="alert"
            className="mx-4 mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 sm:mx-6"
          >
            {errorGuardado}
          </p>
        )}

        {cargando ? (
          <div className="p-8 text-center text-sm text-slate-500">
            <RefreshCw className="mr-2 inline h-4 w-4 animate-spin text-emerald-700" />
            Consultando cartera de clientes...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <AlertCircle className="mx-auto mb-3 h-6 w-6 text-rose-600" />
            <p role="alert" className="text-sm text-rose-700">{error}</p>
            <button
              type="button"
              onClick={onReintentar}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <RefreshCw className="h-4 w-4" />
              Reintentar
            </button>
          </div>
        ) : clientes.length === 0 ? (
          <div className="p-10 text-center">
            <SearchX className="mx-auto mb-3 h-6 w-6 text-slate-500" />
            <h3 className="text-base font-semibold text-slate-900">
              {hayFiltrosActivos
                ? 'No hay clientes que coincidan'
                : 'Aún no hay clientes'}
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {hayFiltrosActivos
                ? 'Prueba ajustar los filtros o limpiarlos.'
                : 'Crea un cliente para comenzar.'}
            </p>
            {hayFiltrosActivos && (
              <button
                type="button"
                onClick={onLimpiarFiltros}
                className="mt-3 text-sm font-medium text-emerald-700 hover:text-emerald-800"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  {COLUMNAS.map((columna) => {
                    const activa = orden.campo === columna.campo;
                    const Icono = !activa
                      ? ArrowUpDown
                      : orden.direccion === 'asc'
                        ? ArrowUp
                        : ArrowDown;
                    return (
                      <th
                        key={columna.campo}
                        scope="col"
                        className={`px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-600 ${
                          columna.campo === 'monto' ||
                          columna.campo === 'interes'
                            ? 'text-right'
                            : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onOrdenar(columna.campo)}
                          className="inline-flex items-center gap-1.5 hover:text-emerald-800 focus:outline-none focus-visible:underline"
                        >
                          {columna.etiqueta}
                          <Icono className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </th>
                    );
                  })}
                  <th scope="col" className="px-4 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {clientes.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">
                      {cliente.nombre}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-slate-700">
                      {formatearMoneda(cliente.monto)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right tabular-nums text-slate-700">
                      {formatearPorcentaje(cliente.interes)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {formatearFecha(cliente.fecha_pago)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {cliente.delegacion_nombre || 'Sin delegación'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => abrirEditar(cliente)}
                        aria-label={`Editar ${cliente.nombre}`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                      >
                        <Pencil className="h-4 w-4" />
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!cargando && !error && totalFiltrados > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span>
                Mostrando{' '}
                <strong className="font-medium text-slate-900">
                  {(pagina - 1) * porPagina + 1}
                </strong>
                –
                <strong className="font-medium text-slate-900">
                  {Math.min(pagina * porPagina, totalFiltrados)}
                </strong>{' '}
                de{' '}
                <strong className="font-medium text-slate-900">
                  {totalFiltrados}
                </strong>
              </span>
              <label className="inline-flex items-center gap-1.5">
                <span>Filas:</span>
                <select
                  value={porPagina}
                  onChange={(e) => onCambiarPorPagina(Number(e.target.value))}
                  aria-label="Filas por página"
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </label>
            </div>

            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => onCambiarPagina(pagina - 1)}
                disabled={pagina <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Anterior
              </button>
              <span className="text-xs font-medium text-slate-600 tabular-nums">
                Página {pagina} de {totalPaginas}
              </span>
              <button
                type="button"
                onClick={() => onCambiarPagina(pagina + 1)}
                disabled={pagina >= totalPaginas}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Siguiente
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {mostrarFormulario && (
        <ClienteFormModal
          cliente={clienteEditando}
          delegaciones={delegaciones}
          onGuardar={guardarCliente}
          onGuardado={() => setErrorGuardado('')}
          onCerrar={() => setMostrarFormulario(false)}
        />
      )}
    </>
  );
}
