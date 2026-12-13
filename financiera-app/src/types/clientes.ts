export interface Cliente {
  id: number;
  nombre: string;
  monto: number;
  interes: number;
  fecha_pago: string;
  delegacion_nombre: string;
}

export type DatosCliente = Omit<Cliente, 'id'>;
