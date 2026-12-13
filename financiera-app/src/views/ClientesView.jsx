import { ClientesTable } from '../components/ClientesTable';
import { DelegacionesManager } from '../components/DelegacionesManager';
import { FiltrosBar } from '../components/FiltrosBar';
import { ResumenCards } from '../components/ResumenCards';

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
}) {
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
