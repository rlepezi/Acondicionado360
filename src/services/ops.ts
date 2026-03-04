/**
 * Operación del mes: KPIs y listado derivado de cotizaciones finalizadas.
 * Timezone America/Santiago para el rango del mes.
 */
import { getCotizacionesFinalizadasEnMes } from './quotes'
import type { Cotizacion } from '../types/quotes'

export interface OpsKpis {
  ingresos: number
  costos: number
  margenBruto: number
  margenPct: number
  trabajosFinalizados: number
  ticketPromedio: number
}

function getMonthRange(year: number, month: number): { start: Date; end: Date } {
  const start = new Date(year, month, 1, 0, 0, 0, 0)
  const end = new Date(year, month + 1, 0, 23, 59, 59, 999)
  return { start, end }
}

export async function getTrabajosDelMes(
  tecnicoId: string,
  year: number,
  month: number
): Promise<Cotizacion[]> {
  return getCotizacionesFinalizadasEnMes(tecnicoId, year, month)
}

export function computeOpsKpis(cotizaciones: Cotizacion[]): OpsKpis {
  const ingresos = cotizaciones.reduce((s, c) => s + c.total, 0)
  const costos = cotizaciones.reduce((s, c) => s + (c.costoTotal ?? 0), 0)
  const margenBruto = ingresos - costos
  const margenPct = ingresos > 0 ? (margenBruto / ingresos) * 100 : 0
  const n = cotizaciones.length
  const ticketPromedio = n > 0 ? ingresos / n : 0
  return {
    ingresos,
    costos,
    margenBruto,
    margenPct,
    trabajosFinalizados: n,
    ticketPromedio,
  }
}
