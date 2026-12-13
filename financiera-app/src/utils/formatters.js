export function normalizarTexto(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const formatoMonedaMXN = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function formatearMoneda(monto) {
  return formatoMonedaMXN.format(Number(monto) || 0);
}

export function formatearPorcentaje(interes) {
  return `${(Number(interes) || 0).toFixed(1)}%`;
}

export function formatearFecha(fechaIso) {
  if (!fechaIso) return '—';

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(fechaIso);
  if (!match) return fechaIso;

  const [, anio, mes, dia] = match;
  return new Date(Number(anio), Number(mes) - 1, Number(dia)).toLocaleDateString(
    'es-MX',
    { day: '2-digit', month: 'short', year: 'numeric' }
  );
}
