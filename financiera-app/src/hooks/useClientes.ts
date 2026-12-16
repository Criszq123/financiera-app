import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  Cliente,
  DatosCliente,
  FiltrosClientes,
  OrdenClientes,
  ResumenClientes,
} from '../types/clientes';
import {
  actualizarCliente,
  consultarClientes,
  crearCliente,
} from '../services/clientes';
import { obtenerMensajeError } from '../utils/errors';

const FILTROS_INICIALES: FiltrosClientes = {
  busqueda: '',
  montoMin: '',
  montoMax: '',
  rangoInteres: 'todos',
  anioPago: 'todos',
};

const ORDEN_INICIAL: OrdenClientes = {
  campo: 'fecha_pago',
  direccion: 'desc',
};

const RESUMEN_INICIAL: ResumenClientes = {
  cantidad: 0,
  totalClientes: 0,
  sumaMontos: 0,
  promedioInteres: 0,
  montoPromedio: 0,
};

const POR_PAGINA_INICIAL = 10;

type CampoOrdenCliente = keyof Cliente;

export function useClientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [resumen, setResumen] = useState<ResumenClientes>(RESUMEN_INICIAL);
  const [aniosPagoDisponibles, setAniosPagoDisponibles] = useState<string[]>([]);
  const [cargando, setCargando] = useState(false);
  const [errorClientes, setErrorClientes] = useState('');
  const [filtros, setFiltrosState] = useState<FiltrosClientes>(FILTROS_INICIALES);
  const [orden, setOrden] = useState<OrdenClientes>(ORDEN_INICIAL);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPaginaState] = useState(POR_PAGINA_INICIAL);

  const habilitadoRef = useRef(false);
  const requestIdRef = useRef(0);
  const filtrosRef = useRef(filtros);
  const ordenRef = useRef(orden);
  const paginaRef = useRef(pagina);
  const porPaginaRef = useRef(porPagina);
  const ultimaConsultaRef = useRef('');
  const filtrosTextoAnterioresRef = useRef({
    busqueda: FILTROS_INICIALES.busqueda,
    montoMin: FILTROS_INICIALES.montoMin,
    montoMax: FILTROS_INICIALES.montoMax,
  });

  useEffect(() => {
    filtrosRef.current = filtros;
    ordenRef.current = orden;
    paginaRef.current = pagina;
    porPaginaRef.current = porPagina;
  }, [filtros, orden, pagina, porPagina]);

  const ejecutarConsulta = useCallback(
    async (
      filtrosConsulta: FiltrosClientes,
      ordenConsulta: OrdenClientes,
      paginaConsulta: number,
      porPaginaConsulta: number
    ) => {
      const requestId = ++requestIdRef.current;
      ultimaConsultaRef.current = JSON.stringify({
        filtros: filtrosConsulta,
        orden: ordenConsulta,
        pagina: paginaConsulta,
        porPagina: porPaginaConsulta,
      });

      setCargando(true);
      setErrorClientes('');
      try {
        const resultado = await consultarClientes(
          filtrosConsulta,
          ordenConsulta,
          {
            limit: porPaginaConsulta,
            offset: (paginaConsulta - 1) * porPaginaConsulta,
          }
        );
        if (requestId !== requestIdRef.current) return;
        setClientes(resultado.items);
        setResumen(resultado.resumen);
        setAniosPagoDisponibles(resultado.aniosDisponibles);
      } catch (error) {
        if (requestId !== requestIdRef.current) return;
        setErrorClientes(
          obtenerMensajeError(error, 'Error al obtener los clientes.')
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setCargando(false);
        }
      }
    },
    []
  );

  const cargarClientes = useCallback(async () => {
    habilitadoRef.current = true;
    await ejecutarConsulta(
      filtrosRef.current,
      ordenRef.current,
      paginaRef.current,
      porPaginaRef.current
    );
  }, [ejecutarConsulta]);

  useEffect(() => {
    if (!habilitadoRef.current) return;

    const claveActual = JSON.stringify({ filtros, orden, pagina, porPagina });
    if (claveActual === ultimaConsultaRef.current) return;

    const cambioTextoONumero =
      filtros.busqueda !== filtrosTextoAnterioresRef.current.busqueda ||
      filtros.montoMin !== filtrosTextoAnterioresRef.current.montoMin ||
      filtros.montoMax !== filtrosTextoAnterioresRef.current.montoMax;

    filtrosTextoAnterioresRef.current = {
      busqueda: filtros.busqueda,
      montoMin: filtros.montoMin,
      montoMax: filtros.montoMax,
    };

    const delay = cambioTextoONumero ? 250 : 0;
    const timer = window.setTimeout(() => {
      void ejecutarConsulta(filtros, orden, pagina, porPagina);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [ejecutarConsulta, filtros, orden, pagina, porPagina]);

  const setFiltros = useCallback((nuevosFiltros: FiltrosClientes) => {
    setFiltrosState(nuevosFiltros);
    setPagina(1);
  }, []);

  const setPorPagina = useCallback((nuevoPorPagina: number) => {
    setPorPaginaState(nuevoPorPagina);
    setPagina(1);
  }, []);

  const resetClientes = useCallback(() => {
    habilitadoRef.current = false;
    requestIdRef.current += 1;
    ultimaConsultaRef.current = '';
    filtrosTextoAnterioresRef.current = {
      busqueda: FILTROS_INICIALES.busqueda,
      montoMin: FILTROS_INICIALES.montoMin,
      montoMax: FILTROS_INICIALES.montoMax,
    };
    setClientes([]);
    setResumen(RESUMEN_INICIAL);
    setAniosPagoDisponibles([]);
    setCargando(false);
    setErrorClientes('');
    setFiltrosState(FILTROS_INICIALES);
    setOrden(ORDEN_INICIAL);
    setPagina(1);
    setPorPaginaState(POR_PAGINA_INICIAL);
  }, []);

  const limpiarFiltros = useCallback(() => {
    setFiltrosState(FILTROS_INICIALES);
    setPagina(1);
  }, []);

  const handleCrearCliente = useCallback(
    async (datosCliente: DatosCliente) => {
      const nuevoCliente = await crearCliente(datosCliente);
      setFiltrosState(FILTROS_INICIALES);
      setPagina(1);
      filtrosTextoAnterioresRef.current = {
        busqueda: FILTROS_INICIALES.busqueda,
        montoMin: FILTROS_INICIALES.montoMin,
        montoMax: FILTROS_INICIALES.montoMax,
      };
      if (habilitadoRef.current) {
        await ejecutarConsulta(
          FILTROS_INICIALES,
          ordenRef.current,
          1,
          porPaginaRef.current
        );
      }
      return nuevoCliente;
    },
    [ejecutarConsulta]
  );

  const handleActualizarCliente = useCallback(
    async (clienteId: number, datosCliente: DatosCliente) => {
      const actualizado = await actualizarCliente(clienteId, datosCliente);
      if (habilitadoRef.current) {
        await ejecutarConsulta(
          filtrosRef.current,
          ordenRef.current,
          paginaRef.current,
          porPaginaRef.current
        );
      }
      return actualizado;
    },
    [ejecutarConsulta]
  );

  const handleOrdenar = useCallback((campo: CampoOrdenCliente) => {
    setOrden((anterior) => ({
      campo,
      direccion:
        anterior.campo === campo && anterior.direccion === 'asc'
          ? 'desc'
          : 'asc',
    }));
    setPagina(1);
  }, []);

  const totalPaginas = Math.max(1, Math.ceil(resumen.cantidad / porPagina));

  const hayFiltrosActivos =
    filtros.busqueda.trim() !== '' ||
    filtros.montoMin !== '' ||
    filtros.montoMax !== '' ||
    filtros.rangoInteres !== 'todos' ||
    filtros.anioPago !== 'todos';

  return {
    clientes,
    clientesFiltradosYOrdenados: clientes,
    resumen,
    cargando,
    errorClientes,
    filtros,
    setFiltros,
    orden,
    pagina,
    porPagina,
    totalPaginas,
    setPagina,
    setPorPagina,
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
