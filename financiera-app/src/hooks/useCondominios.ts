import { useCallback, useState } from 'react';
import {
  createCondominio,
  getCondominios,
  getResumenCondominios,
} from '../services/condominios';
import {
  asignarDelegacionACondominio,
} from '../services/delegaciones';
import type { Condominio, ResumenCondominioDelegacion } from '../types/condominio';
import type { Delegacion } from '../types/delegacion';
import { obtenerMensajeError } from '../utils/errors';

interface UseCondominiosOptions {
  cargarDelegaciones: () => Promise<void>;
  onDelegacionActualizada: (delegacion: Delegacion) => void;
}

export function useCondominios({
  cargarDelegaciones,
  onDelegacionActualizada,
}: UseCondominiosOptions) {
  const [condominios, setCondominios] = useState<Condominio[]>([]);
  const [resumenCondominios, setResumenCondominios] = useState<
    ResumenCondominioDelegacion[]
  >([]);
  const [cargandoListaCondominios, setCargandoListaCondominios] =
    useState(false);
  const [cargandoResumenCondominios, setCargandoResumenCondominios] =
    useState(false);
  const [errorListaCondominios, setErrorListaCondominios] = useState('');
  const [errorResumenCondominios, setErrorResumenCondominios] = useState('');

  const cargarListaCondominios = useCallback(async () => {
    setCargandoListaCondominios(true);
    setErrorListaCondominios('');
    try {
      setCondominios(await getCondominios());
    } catch (error) {
      setErrorListaCondominios(
        obtenerMensajeError(error, 'Error al obtener los condominios.')
      );
    } finally {
      setCargandoListaCondominios(false);
    }
  }, []);

  const cargarResumenCondominios = useCallback(async () => {
    setCargandoResumenCondominios(true);
    setErrorResumenCondominios('');
    try {
      setResumenCondominios(await getResumenCondominios());
    } catch (error) {
      setErrorResumenCondominios(
        obtenerMensajeError(error, 'Error al obtener el resumen de condominios.')
      );
    } finally {
      setCargandoResumenCondominios(false);
    }
  }, []);

  const cargarVistaCondominios = useCallback(async () => {
    await Promise.all([
      cargarListaCondominios(),
      cargarResumenCondominios(),
      cargarDelegaciones(),
    ]);
  }, [cargarDelegaciones, cargarListaCondominios, cargarResumenCondominios]);

  const handleCrearCondominio = useCallback(
    async (nombre: string) => {
      const nuevo = await createCondominio(nombre);
      await Promise.all([
        cargarListaCondominios(),
        cargarResumenCondominios(),
      ]);
      return nuevo;
    },
    [cargarListaCondominios, cargarResumenCondominios]
  );

  const handleAsignarDelegacion = useCallback(
    async (delegacionId: number, nombreCondominio: string) => {
      const actualizada = await asignarDelegacionACondominio(
        delegacionId,
        nombreCondominio
      );
      onDelegacionActualizada(actualizada);
      await cargarResumenCondominios();
      return actualizada;
    },
    [cargarResumenCondominios, onDelegacionActualizada]
  );

  const resetCondominios = useCallback(() => {
    setCondominios([]);
    setResumenCondominios([]);
    setCargandoListaCondominios(false);
    setCargandoResumenCondominios(false);
    setErrorListaCondominios('');
    setErrorResumenCondominios('');
  }, []);

  return {
    condominios,
    resumenCondominios,
    cargandoListaCondominios,
    cargandoResumenCondominios,
    errorListaCondominios,
    errorResumenCondominios,
    cargarListaCondominios,
    cargarResumenCondominios,
    cargarVistaCondominios,
    resetCondominios,
    handleCrearCondominio,
    handleAsignarDelegacion,
  };
}
