import { Percent, Users, Wallet } from 'lucide-react';
import { formatearMoneda, formatearPorcentaje } from '../utils/formatters';
import type { Cliente } from '../types/clientes';

interface ResumenCardsProps {
  clientesFiltrados: Cliente[];
  totalClientes: number;
  cargando: boolean;
}

export function ResumenCards({
  clientesFiltrados,
  totalClientes,
  cargando,
}: ResumenCardsProps) {
  const cantidad = clientesFiltrados.length;
  const sumaMontos = clientesFiltrados.reduce((acc, c) => acc + c.monto, 0);
  const promedioInteres =
    cantidad > 0
      ? clientesFiltrados.reduce((acc, c) => acc + c.interes, 0) / cantidad
      : 0;
  const montoPromedio = cantidad > 0 ? sumaMontos / cantidad : 0;

  const cards = [
    {
      label: 'Clientes mostrados',
      value: cargando ? '—' : `${cantidad}`,
      subtext: cargando ? 'Cargando...' : `de ${totalClientes} registrados`,
      icon: Users,
    },
    {
      label: 'Monto total filtrado',
      value: cargando ? '—' : formatearMoneda(sumaMontos),
      subtext: 'Suma de los montos visibles',
      icon: Wallet,
    },
    {
      label: 'Interés promedio',
      value: cargando ? '—' : formatearPorcentaje(promedioInteres),
      subtext: 'Sobre resultados actuales',
      icon: Percent,
    },
    {
      label: 'Monto promedio',
      value: cargando ? '—' : formatearMoneda(montoPromedio),
      subtext: 'Por cliente en los resultados',
      icon: Wallet,
    },
  ];

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {card.label}
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums truncate">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500 truncate">{card.subtext}</p>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <Icon className="h-4 w-4" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
