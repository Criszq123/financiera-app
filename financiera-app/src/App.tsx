import { useCallback, useEffect, useRef, useState } from 'react';
import { Landmark, LogOut, RefreshCw } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { LoginAdmin } from './components/LoginAdmin.tsx';
import {
  getCurrentSession,
  signOutAdmin,
  subscribeAuthChanges,
} from './services/auth';
import { getDelegaciones } from './services/delegaciones';
import { obtenerMensajeError } from './utils/errors';
import { useClientes } from './hooks/useClientes';
import { useCondominios } from './hooks/useCondominios';
import { ClientesView } from './views/ClientesView.tsx';
import { CondominiosView } from './views/CondominiosView.tsx';
import type { Delegacion } from './types/delegacion';

type VistaActiva = 'clientes' | 'condominios';

const VISTAS: { id: VistaActiva; etiqueta: string }[] = [
  { id: 'clientes', etiqueta: 'Clientes' },
  { id: 'condominios', etiqueta: 'Condominios' },
];

export default function App() {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [verificandoSesion, setVerificandoSesion] = useState(true);
  const [errorSesion, setErrorSesion] = useState('');
  const [delegaciones, setDelegaciones] = useState<Delegacion[]>([]);
  const [cargandoDelegaciones, setCargandoDelegaciones] = useState(false);
  const [errorDelegaciones, setErrorDelegaciones] = useState('');
  const [errorCerrarSesion, setErrorCerrarSesion] = useState('');
  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const [vistaActiva, setVistaActiva] = useState<VistaActiva>('clientes');

  const {
    clientesFiltradosYOrdenados,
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
    handleCrearCliente,
    handleActualizarCliente,
    handleOrdenar,
    limpiarFiltros,
  } = useClientes();

  const cargarDelegaciones = useCallback(async () => {
    setCargandoDelegaciones(true);
    setErrorDelegaciones('');
    try {
      setDelegaciones(await getDelegaciones());
    } catch (err: unknown) {
      setErrorDelegaciones(
        obtenerMensajeError(err, 'Error al obtener las delegaciones.')
      );
    } finally {
      setCargandoDelegaciones(false);
    }
  }, []);

  const handleDelegacionActualizada = useCallback(
    (actualizada: Delegacion) => {
      setDelegaciones((actuales) =>
        actuales.map((delegacion) =>
          delegacion.id === actualizada.id ? actualizada : delegacion
        )
      );
    },
    []
  );

  const {
    condominios,
    resumenCondominios,
    cargandoListaCondominios,
    cargandoResumenCondominios,
    errorListaCondominios,
    errorResumenCondominios,
    cargarResumenCondominios,
    cargarVistaCondominios,
    resetCondominios,
    handleCrearCondominio,
    handleAsignarDelegacion,
  } = useCondominios({
    cargarDelegaciones,
    onDelegacionActualizada: handleDelegacionActualizada,
  });

  const resetSesion = useCallback(() => {
    resetClientes();
    setDelegaciones([]);
    setErrorDelegaciones('');
    resetCondominios();
    setVistaActiva('clientes');
  }, [resetClientes, resetCondominios]);

  const usuarioAutenticadoId = useRef<string | null>(null);
  const manejarCambioAuth = useCallback(
    (user: User | null) => {
      const nuevoIdUsuario = user?.id ?? null;
      if (usuarioAutenticadoId.current !== nuevoIdUsuario) {
        usuarioAutenticadoId.current = nuevoIdUsuario;
        if (user) {
          void cargarClientes();
          void cargarDelegaciones();
        } else {
          resetSesion();
        }
      }

      setUsuario(user);
      setErrorSesion('');
    },
    [cargarClientes, cargarDelegaciones, resetSesion]
  );

  useEffect(() => {
    let activo = true;

    getCurrentSession()
      .then((user) => {
        if (activo) manejarCambioAuth(user);
      })
      .catch((err: unknown) => {
        if (activo) {
          setUsuario(null);
          setErrorSesion(
            obtenerMensajeError(err, 'No se pudo verificar la sesión.')
          );
        }
      })
      .finally(() => {
        if (activo) setVerificandoSesion(false);
      });

    const unsubscribe = subscribeAuthChanges(manejarCambioAuth);

    return () => {
      activo = false;
      unsubscribe();
    };
  }, [manejarCambioAuth]);

  function handleLoginSuccess(user: User): void {
    manejarCambioAuth(user);
  }

  async function handleLogout(): Promise<void> {
    setErrorCerrarSesion('');
    setCerrandoSesion(true);
    try {
      await signOutAdmin();
      manejarCambioAuth(null);
    } catch (err: unknown) {
      setErrorCerrarSesion(
        obtenerMensajeError(err, 'No se pudo cerrar la sesión.')
      );
    } finally {
      setCerrandoSesion(false);
    }
  }

  function handleDelegacionCreada(delegacion: Delegacion): void {
    setDelegaciones((actuales) =>
      [...actuales, delegacion].sort((a, b) =>
        a.nombre.localeCompare(b.nombre, 'es')
      )
    );
  }

  function handleCambiarVista(vista: VistaActiva): void {
    setVistaActiva(vista);
    if (vista === 'condominios' && usuario) {
      cargarVistaCondominios();
    }
  }

  const actualizandoVista =
    vistaActiva === 'clientes'
      ? cargando
      : cargandoListaCondominios ||
        cargandoResumenCondominios ||
        cargandoDelegaciones;
  const actualizarVista =
    vistaActiva === 'clientes' ? cargarClientes : cargarVistaCondominios;

  if (verificandoSesion) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-sm text-slate-500">
        Verificando sesión...
      </div>
    );
  }

  if (!usuario) {
    return (
      <>
        {errorSesion && (
          <p
            role="alert"
            className="fixed inset-x-4 top-4 z-20 mx-auto max-w-xl rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 shadow"
          >
            {errorSesion}
          </p>
        )}
        <LoginAdmin onSuccess={handleLoginSuccess} />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 text-white">
              <Landmark className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
                  Buscador de Clientes
                </h1>
                <span className="hidden items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20 md:inline-flex">
                  Conectado a Supabase
                </span>
              </div>
              <p className="hidden text-xs text-slate-500 sm:block">
                {usuario.email
                  ? `Sesión: ${usuario.email}`
                  : 'Consulta rápida de cartera'}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={actualizarVista}
              disabled={actualizandoVista}
              title="Actualizar la vista actual"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${actualizandoVista ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Actualizar</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              disabled={cerrandoSesion}
              title="Cerrar sesión"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">
                {cerrandoSesion ? 'Saliendo...' : 'Salir'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {errorCerrarSesion && (
        <p role="alert" className="mx-auto mt-3 w-full max-w-6xl px-4 text-sm text-rose-700 sm:px-6">
          {errorCerrarSesion}
        </p>
      )}

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
        <div
          role="group"
          aria-label="Vistas del panel"
          className="inline-flex self-start rounded-lg border border-slate-200 bg-white p-1"
        >
          {VISTAS.map(({ id, etiqueta }) => (
            <button
              key={id}
              type="button"
              aria-pressed={vistaActiva === id}
              onClick={() => handleCambiarVista(id)}
              className={`rounded-md px-3.5 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                vistaActiva === id
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {etiqueta}
            </button>
          ))}
        </div>

        {vistaActiva === 'clientes' ? (
          <ClientesView
            delegaciones={delegaciones}
            cargandoDelegaciones={cargandoDelegaciones}
            errorDelegaciones={errorDelegaciones}
            onDelegacionCreada={handleDelegacionCreada}
            clientes={clientesFiltradosYOrdenados}
            resumen={resumen}
            cargandoClientes={cargando}
            errorClientes={errorClientes}
            orden={orden}
            onOrdenar={handleOrdenar}
            onCrearCliente={handleCrearCliente}
            onActualizarCliente={handleActualizarCliente}
            onReintentarClientes={cargarClientes}
            filtros={filtros}
            aniosPagoDisponibles={aniosPagoDisponibles}
            hayFiltrosActivos={hayFiltrosActivos}
            onCambiarFiltros={setFiltros}
            onLimpiarFiltros={limpiarFiltros}
            pagina={pagina}
            porPagina={porPagina}
            totalPaginas={totalPaginas}
            onCambiarPagina={setPagina}
            onCambiarPorPagina={setPorPagina}
          />
        ) : (
          <CondominiosView
            condominios={condominios}
            resumenCondominios={resumenCondominios}
            delegaciones={delegaciones}
            cargandoCondominios={cargandoListaCondominios}
            cargandoDelegaciones={cargandoDelegaciones}
            cargandoResumen={cargandoResumenCondominios}
            errorCondominios={errorListaCondominios}
            errorDelegaciones={errorDelegaciones}
            errorResumen={errorResumenCondominios}
            onCrearCondominio={handleCrearCondominio}
            onAsignarDelegacion={handleAsignarDelegacion}
            onReintentar={cargarVistaCondominios}
            onReintentarResumen={cargarResumenCondominios}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <span>Financiera · Consulta de cartera</span>
          <span>Haz clic en cualquier encabezado para ordenar</span>
        </div>
      </footer>
    </div>
  );
}
