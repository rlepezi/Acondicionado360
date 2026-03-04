import type { CotizacionItem, DescuentoTipo } from '../types/quotes'

export function computeLineSubtotal(cantidad: number, precioUnitario: number): number {
  return Math.round(cantidad * precioUnitario)
}

export function computeLineCosto(cantidad: number, costoUnitario: number): number {
  return Math.round(cantidad * costoUnitario)
}

export function computeSubtotal(items: CotizacionItem[]): number {
  return items.reduce((s, it) => s + it.subtotalLinea, 0)
}

export function computeCostoTotal(items: CotizacionItem[]): number {
  return items.reduce((s, it) => s + (it.costoLinea ?? 0), 0)
}

export function applyDescuento(
  subtotal: number,
  tipo: DescuentoTipo | undefined,
  valor: number
): number {
  if (!tipo || valor <= 0) return subtotal
  if (tipo === 'monto') return Math.max(0, subtotal - valor)
  if (tipo === 'porcentaje') return Math.max(0, subtotal * (1 - valor / 100))
  return subtotal
}

export function computeTotals(
  items: CotizacionItem[],
  descuentoTipo: DescuentoTipo | undefined,
  descuentoValor: number
): {
  subtotal: number
  total: number
  costoTotal: number
  margenBruto: number
  margenPct: number
} {
  const subtotal = computeSubtotal(items)
  const costoTotal = computeCostoTotal(items)
  const total = applyDescuento(subtotal, descuentoTipo, descuentoValor)
  const margenBruto = total - costoTotal
  const margenPct = total > 0 ? (margenBruto / total) * 100 : 0
  return { subtotal, total, costoTotal, margenBruto, margenPct }
}
