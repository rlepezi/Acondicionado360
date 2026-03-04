import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { getProductoById } from './productos'
import type { Oferta, DescuentoTipoOferta } from '../types'
import { isBetween } from '../utils/dates'

const COLLECTION = 'ofertas'

function toOferta(id: string, data: Record<string, unknown>): Oferta {
  return {
    id,
    tecnicoId: data.tecnicoId as string,
    productoId: data.productoId as string,
    titulo: data.titulo as string,
    descripcion: (data.descripcion as string) ?? '',
    descuentoTipo: (data.descuentoTipo as DescuentoTipoOferta) ?? 'porcentaje',
    descuentoValor: (data.descuentoValor as number) ?? 0,
    precioFinal: (data.precioFinal as number) ?? 0,
    fechaInicio: (data.fechaInicio as Timestamp)?.toDate?.() ?? new Date(),
    fechaFin: (data.fechaFin as Timestamp)?.toDate?.() ?? new Date(),
    activa: data.activa !== false,
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
  }
}

export type OfertaCreate = Omit<
  Oferta,
  'id' | 'tecnicoId' | 'createdAt' | 'updatedAt'
>

export type OfertaUpdate = Partial<
  Pick<
    Oferta,
    | 'productoId'
    | 'titulo'
    | 'descripcion'
    | 'descuentoTipo'
    | 'descuentoValor'
    | 'precioFinal'
    | 'fechaInicio'
    | 'fechaFin'
    | 'activa'
  >
>

/** Calcula precio final: porcentaje => precioLista * (1 - valor/100), monto => precioLista - valor; mínimo 0. */
export function calcularPrecioFinal(
  precioLista: number,
  descuentoTipo: DescuentoTipoOferta,
  descuentoValor: number
): number {
  if (descuentoValor <= 0) return Math.max(0, precioLista)
  if (descuentoTipo === 'porcentaje') {
    return Math.max(0, Math.round(precioLista * (1 - descuentoValor / 100)))
  }
  return Math.max(0, Math.round(precioLista - descuentoValor))
}

/** Lista todas las ofertas del técnico (dashboard). */
export async function getOfertas(tecnicoId: string): Promise<Oferta[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    orderBy('fechaFin', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toOferta(d.id, d.data()))
}

/** Lista ofertas activas y vigentes (hoy entre fechaInicio y fechaFin). Query con activa==true para lectura pública sin auth. */
export async function getOfertasActivas(
  tecnicoId: string
): Promise<Oferta[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    where('activa', '==', true),
    orderBy('fechaFin', 'desc')
  )
  const snap = await getDocs(q)
  const list = snap.docs.map((d) => toOferta(d.id, d.data()))
  const hoy = new Date()
  return list.filter((o) => isBetween(hoy, o.fechaInicio, o.fechaFin))
}

export async function getOfertaById(id: string): Promise<Oferta | null> {
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return toOferta(snap.id, snap.data())
}

export async function createOferta(
  tecnicoId: string,
  data: OfertaCreate
): Promise<string> {
  const now = new Date()
  const payload = {
    tecnicoId,
    productoId: data.productoId,
    titulo: data.titulo,
    descripcion: data.descripcion ?? '',
    descuentoTipo: data.descuentoTipo ?? 'porcentaje',
    descuentoValor: data.descuentoValor ?? 0,
    precioFinal: data.precioFinal ?? 0,
    fechaInicio: Timestamp.fromDate(
      data.fechaInicio instanceof Date ? data.fechaInicio : new Date(data.fechaInicio)
    ),
    fechaFin: Timestamp.fromDate(
      data.fechaFin instanceof Date ? data.fechaFin : new Date(data.fechaFin)
    ),
    activa: data.activa !== false,
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  }
  const docRef = await addDoc(collection(db, COLLECTION), payload)
  return docRef.id
}

export async function updateOferta(
  id: string,
  data: OfertaUpdate
): Promise<void> {
  const update: Record<string, unknown> = {
    ...data,
    updatedAt: Timestamp.fromDate(new Date()),
  }
  if (data.fechaInicio !== undefined) {
    update.fechaInicio = Timestamp.fromDate(
      data.fechaInicio instanceof Date ? data.fechaInicio : new Date(data.fechaInicio)
    )
  }
  if (data.fechaFin !== undefined) {
    update.fechaFin = Timestamp.fromDate(
      data.fechaFin instanceof Date ? data.fechaFin : new Date(data.fechaFin)
    )
  }
  await updateDoc(doc(db, COLLECTION, id), update)
}

export async function deleteOferta(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}

/** Oferta con datos del producto (para listado público/dashboard). */
export interface OfertaConProducto extends Oferta {
  producto?: {
    nombre: string
    btu: number
    precioLista?: number
    imagenUrl?: string
  } | null
}

export async function getOfertasConProducto(
  tecnicoId: string
): Promise<OfertaConProducto[]> {
  const ofertas = await getOfertas(tecnicoId)
  const result: OfertaConProducto[] = []
  for (const o of ofertas) {
    const prod = await getProductoById(o.productoId)
    result.push({
      ...o,
      producto: prod
        ? {
            nombre: prod.nombre,
            btu: prod.btu,
            precioLista: prod.precioLista,
            imagenUrl: prod.imagenUrl,
          }
        : null,
    })
  }
  return result
}

export async function getOfertasActivasConProducto(
  tecnicoId: string
): Promise<OfertaConProducto[]> {
  const ofertas = await getOfertasActivas(tecnicoId)
  const result: OfertaConProducto[] = []
  for (const o of ofertas) {
    let prod: Awaited<ReturnType<typeof getProductoById>> = null
    try {
      prod = await getProductoById(o.productoId)
    } catch {
      // Producto no visible o sin permiso de lectura (sitio público)
    }
    result.push({
      ...o,
      producto: prod
        ? {
            nombre: prod.nombre,
            btu: prod.btu,
            precioLista: prod.precioLista,
            imagenUrl: prod.imagenUrl,
          }
        : null,
    })
  }
  return result
}
