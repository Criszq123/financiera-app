export interface Cliente {
  id: number;
  nombre: string;
  monto: number;
  interes: number;
  fecha_pago: string;
  delegacion_id: number | null;
  delegacion_nombre: string;
}

export interface FiltrosClientes {
  busqueda: string;
  montoMin: string;
  montoMax: string;
  rangoInteres: string;
  anioPago: string;
}

export interface OrdenClientes {
  campo: keyof Cliente;
  direccion: 'asc' | 'desc';
}

export type DatosCliente = Omit<
  Cliente,
  'id' | 'delegacion_id' | 'delegacion_nombre'
> & {
  delegacion_id: number;
};
