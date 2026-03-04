/**
 * Cotizaciones: estados, ítems y historial de cambios.
 */
export type CotizacionEstado =
  | 'borrador'
  | 'enviada'
  | 'en_negociacion'
  | 'aceptada'
  | 'agendada'
  | 'en_ejecucion'
  | 'finalizada'
  | 'cancelada'

export type CotizacionItemTipo = 'equipo' | 'servicio' | 'insumo'

export interface CotizacionItem {
  tipo: CotizacionItemTipo
  refId?: string
  nombre: string
  cantidad: number
  unidad?: string
  precioUnitario: number
  costoUnitario?: number
  subtotalLinea: number
  costoLinea?: number
  precioAjustado?: boolean // override manual en cotización
}

export type DescuentoTipo = 'monto' | 'porcentaje'

export interface CotizacionClienteSnapshot {
  clienteId?: string
  nombre: string
  telefono: string
  correo: string
  direccion?: string
}

export interface Cotizacion {
  id: string
  tecnicoId: string
  numero: string
  estado: CotizacionEstado
  cliente: CotizacionClienteSnapshot
  items: CotizacionItem[]
  descuentoTipo?: DescuentoTipo
  descuentoValor: number
  subtotal: number
  total: number
  costoTotal?: number
  margenBruto?: number
  margenPct?: number
  createdAt: Date
  updatedAt: Date
  enviadaAt?: Date
  vencimientoAt?: Date
  finalizadaAt?: Date
  canceladaAt?: Date
  notas?: string
}

export interface CotizacionHistorialEntry {
  from: CotizacionEstado
  to: CotizacionEstado
  nota?: string
  createdAt: Date
  tecnicoId: string
}

export const COTIZACION_ESTADOS: CotizacionEstado[] = [
  'borrador',
  'enviada',
  'en_negociacion',
  'aceptada',
  'agendada',
  'en_ejecucion',
  'finalizada',
  'cancelada',
]
