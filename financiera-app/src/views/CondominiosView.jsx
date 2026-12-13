import { CondominioCreator } from '../components/CondominioCreator';
import { CondominiosManager } from '../components/CondominiosManager';
import { CondominiosTable } from '../components/CondominiosTable';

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
}) {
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
