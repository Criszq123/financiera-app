import { ClientesTable } from '../components/ClientesTable.tsx';
import { DelegacionesManager } from '../components/DelegacionesManager.tsx';
import { FiltrosBar } from '../components/FiltrosBar.tsx';
import { ResumenCards } from '../components/ResumenCards.tsx';
import type {
  Cliente,
  DatosCliente,
  FiltrosClientes,
  OrdenClientes,
  ResumenClientes,
} from '../types/clientes';
import type { Delegacion } from '../types/delegacion';

interface ClientesViewProps {
  delegaciones: Delegacion[];
  cargandoDelegaciones: boolean;
  errorDelegaciones: string;
  onDelegacionCreada: (delegacion: Delegacion) => void;
  clientes: Cliente[];
  resumen: ResumenClientes;
  cargandoClientes: boolean;
  errorClientes: string;
  orden: OrdenClientes;
  onOrdenar: (campo: keyof Cliente) => void;
  onCrearCliente: (datos: DatosCliente) => Promise<Cliente>;
  onActualizarCliente: (
    clienteId: number,
    datos: DatosCliente
  ) => Promise<Cliente>;
  onReintentarClientes: () => Promise<void>;
  filtros: FiltrosClientes;
  aniosPagoDisponibles: string[];
  hayFiltrosActivos: boolean;
  onCambiarFiltros: (filtros: FiltrosClientes) => void;
  onLimpiarFiltros: () => void;
  pagina: number;
  porPagina: number;
  totalPaginas: number;
  onCambiarPagina: (pagina: number) => void;
  onCambiarPorPagina: (porPagina: number) => void;
}

export function ClientesView({
  delegaciones,
  cargandoDelegaciones,
  errorDelegaciones,
  onDelegacionCreada,
  clientes,
  resumen,
  cargandoClientes,
  errorClientes,
  orden,
  onOrdenar,
  onCrearCliente,
  onActualizarCliente,
  onReintentarClientes,
  filtros,
  aniosPagoDisponibles,
  hayFiltrosActivos,
  onCambiarFiltros,
  onLimpiarFiltros,
  pagina,
  porPagina,
  totalPaginas,
  onCambiarPagina,
  onCambiarPorPagina,
}: ClientesViewProps) {
  return (
    <>
      <DelegacionesManager
        delegaciones={delegaciones}
        cargando={cargandoDelegaciones}
        errorCarga={errorDelegaciones}
        onCreada={onDelegacionCreada}
      />
      <ResumenCards resumen={resumen} cargando={cargandoClientes} />
      <FiltrosBar
        filtros={filtros}
        aniosPagoDisponibles={aniosPagoDisponibles}
        hayFiltrosActivos={hayFiltrosActivos}
        onChange={onCambiarFiltros}
        onLimpiar={onLimpiarFiltros}
      />
      <ClientesTable
        clientes={clientes}
        delegaciones={delegaciones}
        cargando={cargandoClientes}
        error={errorClientes}
        orden={orden}
        onOrdenar={onOrdenar}
        onCrearCliente={onCrearCliente}
        onActualizarCliente={onActualizarCliente}
        onReintentar={onReintentarClientes}
        onLimpiarFiltros={onLimpiarFiltros}
        hayFiltrosActivos={hayFiltrosActivos}
        pagina={pagina}
        porPagina={porPagina}
        totalPaginas={totalPaginas}
        totalFiltrados={resumen.cantidad}
        onCambiarPagina={onCambiarPagina}
        onCambiarPorPagina={onCambiarPorPagina}
      />
    </>
  );
}
