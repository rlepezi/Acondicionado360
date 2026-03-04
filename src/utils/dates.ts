/**
 * Helpers para comparar fechas (ofertas vigentes).
 */

/** Fecha actual en formato YYYY-MM-DD para comparar con Firestore */
export function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

/** true si la fecha (Date o ISO string) está entre inicio y fin (inclusive) */
export function isBetween(
  date: Date | string,
  inicio: Date | string,
  fin: Date | string
): boolean {
  const d = typeof date === 'string' ? date.slice(0, 10) : date.toISOString().slice(0, 10)
  const i = typeof inicio === 'string' ? inicio.slice(0, 10) : inicio.toISOString().slice(0, 10)
  const f = typeof fin === 'string' ? fin.slice(0, 10) : fin.toISOString().slice(0, 10)
  return d >= i && d <= f
}

/** Inicio del día en fecha local (para date pickers) */
export function startOfDay(d: Date): Date {
  const out = new Date(d)
  out.setHours(0, 0, 0, 0)
  return out
}

/** Fin del día en fecha local */
export function endOfDay(d: Date): Date {
  const out = new Date(d)
  out.setHours(23, 59, 59, 999)
  return out
}
