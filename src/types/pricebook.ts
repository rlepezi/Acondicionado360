/**
 * Base de precios: una sola colección pricebook_items con type para distinguir.
 * Ventaja: una sola regla Firestore, consultas por tecnicoId + type, fácil de extender.
 */
export type PricebookItemType = 'equipo' | 'servicio' | 'insumo'

export interface PricebookItem {
  id: string
  tecnicoId: string
  type: PricebookItemType
  nombre: string
  btu?: number // solo equipos: 9000, 12000, 18000, 21000, 24000
  unidad?: string // insumos: unidad, metro, etc.
  precioVenta: number
  costo: number
  activo: boolean
  createdAt: Date
  updatedAt: Date
}

export const BTU_OPTIONS = [9000, 12000, 18000, 21000, 24000] as const
