import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  Timestamp,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type {
  Cotizacion,
  CotizacionEstado,
  CotizacionHistorialEntry,
  CotizacionItem,
  CotizacionClienteSnapshot,
  DescuentoTipo,
} from '../types/quotes'

const COLLECTION = 'cotizaciones'
const HISTORIAL = 'historial'

function toDate(v: unknown): Date | undefined {
  if (!v) return undefined
  if (v instanceof Date) return v
  if (typeof (v as { toDate?: () => Date }).toDate === 'function')
    return (v as { toDate: () => Date }).toDate()
  return new Date(v as string)
}

function toCotizacion(id: string, data: Record<string, unknown>): Cotizacion {
  const items = (data.items as Record<string, unknown>[]) ?? []
  return {
    id,
    tecnicoId: data.tecnicoId as string,
    numero: data.numero as string,
    estado: data.estado as CotizacionEstado,
    cliente: data.cliente as CotizacionClienteSnapshot,
    items: items.map((it) => ({
      tipo: it.tipo as CotizacionItem['tipo'],
      refId: it.refId as string | undefined,
      nombre: it.nombre as string,
      cantidad: (it.cantidad as number) ?? 1,
      unidad: it.unidad as string | undefined,
      precioUnitario: (it.precioUnitario as number) ?? 0,
      costoUnitario: it.costoUnitario as number | undefined,
      subtotalLinea: (it.subtotalLinea as number) ?? 0,
      costoLinea: it.costoLinea as number | undefined,
      precioAjustado: it.precioAjustado as boolean | undefined,
    })),
    descuentoTipo: data.descuentoTipo as DescuentoTipo | undefined,
    descuentoValor: (data.descuentoValor as number) ?? 0,
    subtotal: (data.subtotal as number) ?? 0,
    total: (data.total as number) ?? 0,
    costoTotal: data.costoTotal as number | undefined,
    margenBruto: data.margenBruto as number | undefined,
    margenPct: data.margenPct as number | undefined,
    createdAt: toDate(data.createdAt) ?? new Date(),
    updatedAt: toDate(data.updatedAt) ?? new Date(),
    enviadaAt: toDate(data.enviadaAt),
    vencimientoAt: toDate(data.vencimientoAt),
    finalizadaAt: toDate(data.finalizadaAt),
    canceladaAt: toDate(data.canceladaAt),
    notas: data.notas as string | undefined,
  }
}

async function nextNumero(tecnicoId: string): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `COT-${year}-`
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    where('numero', '>=', prefix),
    where('numero', '<=', prefix + '\uf8ff')
  )
  const snap = await getDocs(q)
  let max = 0
  snap.docs.forEach((d) => {
    const num = d.get('numero') as string
    const n = parseInt(num.replace(prefix, ''), 10)
    if (!isNaN(n) && n > max) max = n
  })
  return `${prefix}${String(max + 1).padStart(4, '0')}`
}

export async function getCotizaciones(tecnicoId: string): Promise<Cotizacion[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId)
  )
  const snap = await getDocs(q)
  const list = snap.docs.map((d) => toCotizacion(d.id, d.data()))
  list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  return list
}

export async function getCotizacionesByEstado(
  tecnicoId: string,
  estado: CotizacionEstado
): Promise<Cotizacion[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    where('estado', '==', estado)
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toCotizacion(d.id, d.data()))
}

export async function getCotizacionesFinalizadasEnMes(
  tecnicoId: string,
  year: number,
  month: number
): Promise<Cotizacion[]> {
  const all = await getCotizacionesByEstado(tecnicoId, 'finalizada')
  return all.filter((c) => {
    const at = c.finalizadaAt
    if (!at) return false
    return at.getFullYear() === year && at.getMonth() === month
  })
}

export async function getCotizacionById(id: string): Promise<Cotizacion | null> {
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return toCotizacion(snap.id, snap.data())
}

export async function getHistorial(cotizacionId: string): Promise<CotizacionHistorialEntry[]> {
  const snap = await getDocs(collection(db, COLLECTION, cotizacionId, HISTORIAL))
  return snap.docs.map((d) => {
    const data = d.data()
    return {
      from: data.from as CotizacionEstado,
      to: data.to as CotizacionEstado,
      nota: data.nota as string | undefined,
      createdAt: toDate(data.createdAt) ?? new Date(),
      tecnicoId: data.tecnicoId as string,
    }
  }).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
}

function serializeCliente(c: CotizacionClienteSnapshot): Record<string, unknown> {
  return {
    clienteId: c.clienteId ?? null,
    nombre: c.nombre,
    telefono: c.telefono,
    correo: c.correo,
    direccion: c.direccion ?? null,
  }
}

function serializeItem(it: CotizacionItem): Record<string, unknown> {
  return {
    tipo: it.tipo,
    refId: it.refId ?? null,
    nombre: it.nombre,
    cantidad: it.cantidad,
    unidad: it.unidad ?? null,
    precioUnitario: it.precioUnitario,
    costoUnitario: it.costoUnitario ?? null,
    subtotalLinea: it.subtotalLinea,
    costoLinea: it.costoLinea ?? null,
    precioAjustado: it.precioAjustado ?? null,
  }
}

export async function createCotizacion(
  tecnicoId: string,
  data: Omit<Cotizacion, 'id' | 'numero' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const numero = await nextNumero(tecnicoId)
  const now = new Date()
  const docRef = await addDoc(collection(db, COLLECTION), {
    tecnicoId,
    numero,
    estado: data.estado,
    cliente: serializeCliente(data.cliente),
    items: data.items.map(serializeItem),
    descuentoTipo: data.descuentoTipo ?? null,
    descuentoValor: data.descuentoValor ?? 0,
    subtotal: data.subtotal,
    total: data.total,
    costoTotal: data.costoTotal ?? null,
    margenBruto: data.margenBruto ?? null,
    margenPct: data.margenPct ?? null,
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
    enviadaAt: data.enviadaAt ? Timestamp.fromDate(data.enviadaAt) : null,
    vencimientoAt: data.vencimientoAt ? Timestamp.fromDate(data.vencimientoAt) : null,
    finalizadaAt: null,
    canceladaAt: null,
    notas: data.notas ?? null,
  })
  return docRef.id
}

export async function updateCotizacion(
  id: string,
  data: Partial<Pick<Cotizacion, 'estado' | 'cliente' | 'items' | 'descuentoTipo' | 'descuentoValor' | 'subtotal' | 'total' | 'costoTotal' | 'margenBruto' | 'margenPct' | 'vencimientoAt' | 'notas' | 'enviadaAt' | 'finalizadaAt' | 'canceladaAt'>>
): Promise<void> {
  const payload: Record<string, unknown> = {
    updatedAt: Timestamp.fromDate(new Date()),
    ...data,
  }
  if (data.cliente) payload.cliente = serializeCliente(data.cliente)
  if (data.items) payload.items = data.items.map(serializeItem)
  if (data.enviadaAt !== undefined) payload.enviadaAt = data.enviadaAt ? Timestamp.fromDate(data.enviadaAt) : null
  if (data.vencimientoAt !== undefined) payload.vencimientoAt = data.vencimientoAt ? Timestamp.fromDate(data.vencimientoAt) : null
  if (data.finalizadaAt !== undefined) payload.finalizadaAt = data.finalizadaAt ? Timestamp.fromDate(data.finalizadaAt) : null
  if (data.canceladaAt !== undefined) payload.canceladaAt = data.canceladaAt ? Timestamp.fromDate(data.canceladaAt) : null
  await updateDoc(doc(db, COLLECTION, id), payload)
}

export async function addHistorialEntry(
  cotizacionId: string,
  tecnicoId: string,
  entry: Omit<CotizacionHistorialEntry, 'createdAt' | 'tecnicoId'>
): Promise<void> {
  await addDoc(collection(db, COLLECTION, cotizacionId, HISTORIAL), {
    from: entry.from,
    to: entry.to,
    nota: entry.nota ?? null,
    createdAt: Timestamp.fromDate(new Date()),
    tecnicoId,
  })
}

export async function changeEstado(
  cotizacionId: string,
  tecnicoId: string,
  toEstado: CotizacionEstado,
  nota?: string
): Promise<void> {
  const cot = await getCotizacionById(cotizacionId)
  if (!cot) throw new Error('Cotización no encontrada')
  const fromEstado = cot.estado
  const now = new Date()
  const updates: Record<string, unknown> = {
    estado: toEstado,
    updatedAt: Timestamp.fromDate(now),
  }
  if (toEstado === 'enviada') updates.enviadaAt = Timestamp.fromDate(now)
  if (toEstado === 'finalizada') updates.finalizadaAt = Timestamp.fromDate(now)
  if (toEstado === 'cancelada') updates.canceladaAt = Timestamp.fromDate(now)
  const batch = writeBatch(db)
  batch.update(doc(db, COLLECTION, cotizacionId), updates)
  const histRef = doc(collection(db, COLLECTION, cotizacionId, HISTORIAL))
  batch.set(histRef, {
    from: fromEstado,
    to: toEstado,
    nota: nota ?? null,
    createdAt: Timestamp.fromDate(now),
    tecnicoId,
  })
  await batch.commit()
}
