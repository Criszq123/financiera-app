import { ClientesTable } from '../components/ClientesTable';
import { DelegacionesManager } from '../components/DelegacionesManager';
import { FiltrosBar } from '../components/FiltrosBar';
import { ResumenCards } from '../components/ResumenCards';
import type { Cliente, DatosCliente } from '../types/clientes';
import type { Delegacion } from '../types/delegacion';

interface FiltrosClientes {
  busqueda: string;
  montoMin: string;
  montoMax: string;
  rangoInteres: string;
  anioPago: string;
}

interface OrdenClientes {
  campo: keyof Cliente;
  direccion: 'asc' | 'desc';
}

interface ClientesViewProps {
  delegaciones: Delegacion[];
  cargandoDelegaciones: boolean;
  errorDelegaciones: string;
  onDelegacionCreada: (delegacion: Delegacion) => void;
  clientes: Cliente[];
  totalClientes: number;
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
}

export function ClientesView({
  delegaciones,
  cargandoDelegaciones,
  errorDelegaciones,
  onDelegacionCreada,
  clientes,
  totalClientes,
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
}: ClientesViewProps) {
  return (
    <>
      <DelegacionesManager
        delegaciones={delegaciones}
        cargando={cargandoDelegaciones}
        errorCarga={errorDelegaciones}
        onCreada={onDelegacionCreada}
      />
      <ResumenCards
        clientesFiltrados={clientes}
        totalClientes={totalClientes}
        cargando={cargandoClientes}
      />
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
      />
    </>
  );
}
