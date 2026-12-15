import { CondominioCreator } from '../components/CondominioCreator.tsx';
import { CondominiosManager } from '../components/CondominiosManager.tsx';
import { CondominiosTable } from '../components/CondominiosTable.tsx';
import type { Condominio, ResumenCondominioDelegacion } from '../types/condominio';
import type { Delegacion } from '../types/delegacion';

interface CondominiosViewProps {
  condominios: Condominio[];
  resumenCondominios: ResumenCondominioDelegacion[];
  delegaciones: Delegacion[];
  cargandoCondominios: boolean;
  cargandoDelegaciones: boolean;
  cargandoResumen: boolean;
  errorCondominios: string;
  errorDelegaciones: string;
  errorResumen: string;
  onCrearCondominio: (nombre: string) => Promise<Condominio>;
  onAsignarDelegacion: (
    delegacionId: number,
    condominioId: number
  ) => Promise<Delegacion>;
  onReintentar: () => Promise<void>;
  onReintentarResumen: () => Promise<void>;
}

export function CondominiosView({
  condominios,
  resumenCondominios,
  delegaciones,
  cargandoCondominios,
  cargandoDelegaciones,
  cargandoResumen,
  errorCondominios,
  errorDelegaciones,
  errorResumen,
  onCrearCondominio,
  onAsignarDelegacion,
  onReintentar,
  onReintentarResumen,
}: CondominiosViewProps) {
  return (
    <>
      <CondominioCreator onCrear={onCrearCondominio} />
      <CondominiosManager
        condominios={condominios}
        delegaciones={delegaciones}
        cargando={cargandoCondominios}
        cargandoDelegaciones={cargandoDelegaciones}
        error={errorCondominios}
        errorDelegaciones={errorDelegaciones}
        onAsignar={onAsignarDelegacion}
        onReintentar={onReintentar}
      />
      <CondominiosTable
        resumen={resumenCondominios}
        cargando={cargandoResumen}
        error={errorResumen}
        onReintentar={onReintentarResumen}
      />
    </>
  );
}
