import { useCallback, useMemo, useState } from 'react';
import type { Cliente, DatosCliente } from '../types/clientes';
import {
  actualizarCliente,
  crearCliente,
  getClientes,
} from '../services/clientes';
import { obtenerMensajeError } from '../utils/errors';
import { normalizarTexto } from '../utils/formatters';

const FILTROS_INICIALES = {
  busqueda: '',
  montoMin: '',
  montoMax: '',
  rangoInteres: 'todos',
  anioPago: 'todos',
};

type FiltrosClientes = typeof FILTROS_INICIALES;
type CampoOrdenCliente = keyof Cliente;
type OrdenClientes = {
  campo: CampoOrdenCliente;
  direccion: 'asc' | 'desc';
};

export function useClientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(false);
  const [errorClientes, setErrorClientes] = useState('');
  const [filtros, setFiltros] = useState<FiltrosClientes>(FILTROS_INICIALES);
  const [orden, setOrden] = useState<OrdenClientes>({
    campo: 'fecha_pago',
    direccion: 'desc',
  });

  const cargarClientes = useCallback(async () => {
    setCargando(true);
    setErrorClientes('');
    try {
      setClientes(await getClientes());
    } catch (error) {
      setErrorClientes(
        obtenerMensajeError(error, 'Error al obtener los clientes.')
      );
    } finally {
      setCargando(false);
    }
  }, []);

  const resetClientes = useCallback(() => {
    setClientes([]);
    setCargando(false);
    setErrorClientes('');
    setFiltros(FILTROS_INICIALES);
  }, []);

  const limpiarFiltros = useCallback(() => {
    setFiltros(FILTROS_INICIALES);
  }, []);

  const handleCrearCliente = useCallback(async (datosCliente: DatosCliente) => {
    const nuevoCliente = await crearCliente(datosCliente);
    setClientes((actuales) => [nuevoCliente, ...actuales]);
    setFiltros(FILTROS_INICIALES);
    return nuevoCliente;
  }, []);

  const handleActualizarCliente = useCallback(
    async (clienteId: number, datosCliente: DatosCliente) => {
      const actualizado = await actualizarCliente(clienteId, datosCliente);
      setClientes((actuales) =>
        actuales.map((cliente) =>
          cliente.id === clienteId ? actualizado : cliente
        )
      );
      return actualizado;
    },
    []
  );

  const handleOrdenar = useCallback((campo: CampoOrdenCliente) => {
    setOrden((anterior) => ({
      campo,
      direccion:
        anterior.campo === campo && anterior.direccion === 'asc'
          ? 'desc'
          : 'asc',
    }));
  }, []);

  const aniosPagoDisponibles = useMemo(() => {
    const anios = new Set(
      clientes
        .map((cliente) => cliente.fecha_pago?.slice(0, 4))
        .filter((anio) => /^\d{4}$/.test(anio))
    );
    return Array.from(anios).sort((a, b) => b.localeCompare(a));
  }, [clientes]);

  const hayFiltrosActivos =
    filtros.busqueda.trim() !== '' ||
    filtros.montoMin !== '' ||
    filtros.montoMax !== '' ||
    filtros.rangoInteres !== 'todos' ||
    filtros.anioPago !== 'todos';

  const clientesFiltradosYOrdenados = useMemo(() => {
    const termino = normalizarTexto(filtros.busqueda);
    const min = filtros.montoMin === '' ? null : Number(filtros.montoMin);
    const max = filtros.montoMax === '' ? null : Number(filtros.montoMax);

    const filtrados = clientes.filter((cliente) => {
      if (termino && !normalizarTexto(cliente.nombre).includes(termino)) {
        return false;
      }
      if (min !== null && Number.isFinite(min) && cliente.monto < min) {
        return false;
      }
      if (max !== null && Number.isFinite(max) && cliente.monto > max) {
        return false;
      }
      if (filtros.rangoInteres === 'bajo' && cliente.interes > 4) {
        return false;
      }
      if (
        filtros.rangoInteres === 'medio' &&
        (cliente.interes <= 4 || cliente.interes > 5.5)
      ) {
        return false;
      }
      if (filtros.rangoInteres === 'alto' && cliente.interes <= 5.5) {
        return false;
      }
      if (
        filtros.anioPago !== 'todos' &&
        !cliente.fecha_pago.startsWith(filtros.anioPago)
      ) {
        return false;
      }
      return true;
    });

    const factor = orden.direccion === 'asc' ? 1 : -1;
    return filtrados.toSorted((a, b) => {
      const valorA = a[orden.campo];
      const valorB = b[orden.campo];
      if (
        orden.campo === 'nombre' ||
        orden.campo === 'fecha_pago' ||
        orden.campo === 'delegacion_nombre'
      ) {
        return String(valorA).localeCompare(String(valorB), 'es') * factor;
      }
      return (Number(valorA) - Number(valorB)) * factor;
    });
  }, [clientes, filtros, orden]);

  return {
    clientes,
    clientesFiltradosYOrdenados,
    cargando,
    errorClientes,
    filtros,
    setFiltros,
    orden,
    aniosPagoDisponibles,
    hayFiltrosActivos,
    cargarClientes,
    resetClientes,
    limpiarFiltros,
    handleCrearCliente,
    handleActualizarCliente,
    handleOrdenar,
  };
}
