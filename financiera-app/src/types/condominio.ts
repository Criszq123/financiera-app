export interface Condominio {
  id: number;
  nombre: string;
}

export interface ResumenCondominioDelegacion {
  condominio_id: number;
  condominio: string;
  delegacion_id: number;
  delegacion: string;
  numero_clientes: number;
  prestamo_total: number;
  interes_total: number;
  pago_total: number;
}
