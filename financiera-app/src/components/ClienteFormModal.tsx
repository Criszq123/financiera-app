import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Save, X } from 'lucide-react';
import { obtenerMensajeError } from '../utils/errors';
import type { Cliente, DatosCliente } from '../types/clientes';
import type { Delegacion } from '../types/delegacion';

interface ClienteFormModalProps {
  cliente: Cliente | null;
  delegaciones: Delegacion[];
  onGuardar: (datos: DatosCliente) => Promise<Cliente>;
  onGuardado: (cliente: Cliente) => void;
  onCerrar: () => void;
}

interface FormularioCliente {
  nombre: string;
  monto: string;
  interes: string;
  fecha_pago: string;
  delegacion_id: string;
}

const FORMULARIO_INICIAL: FormularioCliente = {
  nombre: '',
  monto: '',
  interes: '',
  fecha_pago: '',
  delegacion_id: '',
};

const CLASE_INPUT =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600';

export function ClienteFormModal({
  cliente,
  delegaciones,
  onGuardar,
  onGuardado,
  onCerrar,
}: ClienteFormModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [formulario, setFormulario] = useState<FormularioCliente>(() =>
    cliente
      ? {
          nombre: cliente.nombre,
          monto: String(cliente.monto),
          interes: String(cliente.interes),
          fecha_pago: cliente.fecha_pago,
          delegacion_id: String(cliente.delegacion_id ?? ''),
        }
      : FORMULARIO_INICIAL
  );
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  function actualizar(campo: keyof FormularioCliente, valor: string): void {
    setFormulario((actual) => ({ ...actual, [campo]: valor }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setGuardando(true);

    try {
      const clienteGuardado = await onGuardar({
        nombre: formulario.nombre.trim(),
        monto: Number(formulario.monto),
        interes: Number(formulario.interes),
        fecha_pago: formulario.fecha_pago,
        delegacion_id: Number(formulario.delegacion_id),
      });
      onGuardado(clienteGuardado);
      onCerrar();
    } catch (err: unknown) {
      setError(
        obtenerMensajeError(
          err,
          `No se pudo ${cliente ? 'actualizar' : 'crear'} el cliente.`
        )
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cliente-form-titulo"
      aria-describedby="cliente-form-descripcion"
      onCancel={(event) => {
        event.preventDefault();
        if (!guardando) onCerrar();
      }}
      className="m-auto max-h-[calc(100%-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border-0 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/50"
    >
      <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="cliente-form-titulo"
              className="text-lg font-semibold text-slate-900"
            >
              {cliente ? 'Editar cliente' : 'Nuevo cliente'}
            </h2>
            <p
              id="cliente-form-descripcion"
              className="mt-1 text-sm text-slate-500"
            >
              {cliente
                ? 'Actualiza sus datos y su delegación.'
                : 'Registra sus datos y asígnalo a una delegación.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            aria-label="Cerrar formulario"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5 sm:px-6">
        <div>
          <label
            htmlFor="cliente-form-nombre"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Nombre del cliente
          </label>
          <input
            id="cliente-form-nombre"
            type="text"
            value={formulario.nombre}
            onChange={(event) => actualizar('nombre', event.target.value)}
            required
            autoFocus
            className={CLASE_INPUT}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cliente-form-monto"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Monto
            </label>
            <input
              id="cliente-form-monto"
              type="number"
              min="0"
              max="9999999999.99"
              step="0.01"
              value={formulario.monto}
              onChange={(event) => actualizar('monto', event.target.value)}
              required
              className={CLASE_INPUT}
            />
          </div>
          <div>
            <label
              htmlFor="cliente-form-interes"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Interés (%)
            </label>
            <input
              id="cliente-form-interes"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formulario.interes}
              onChange={(event) => actualizar('interes', event.target.value)}
              required
              className={CLASE_INPUT}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="cliente-form-fecha-pago"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Fecha de pago
            </label>
            <input
              id="cliente-form-fecha-pago"
              type="date"
              value={formulario.fecha_pago}
              onChange={(event) => actualizar('fecha_pago', event.target.value)}
              required
              className={CLASE_INPUT}
            />
          </div>
          <div>
            <label
              htmlFor="cliente-form-delegacion"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Delegación
            </label>
            <select
              id="cliente-form-delegacion"
              value={formulario.delegacion_id}
              onChange={(event) =>
                actualizar('delegacion_id', event.target.value)
              }
              required
              disabled={delegaciones.length === 0}
              className={CLASE_INPUT}
            >
              <option value="" disabled>
                {delegaciones.length > 0
                  ? 'Selecciona una delegación'
                  : 'Crea una delegación primero'}
              </option>
              {delegaciones.map((delegacion) => (
                <option key={delegacion.id} value={delegacion.id}>
                  {delegacion.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        {delegaciones.length === 0 && (
          <p className="text-sm text-slate-500">
            Primero registra una delegación para poder asignarla al cliente.
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCerrar}
            disabled={guardando}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-600 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando || delegaciones.length === 0}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {guardando
              ? 'Guardando...'
              : cliente
                ? 'Guardar cambios'
                : 'Guardar cliente'}
          </button>
        </div>
      </form>
    </dialog>
  );
}