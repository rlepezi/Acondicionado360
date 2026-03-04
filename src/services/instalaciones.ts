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
import { addMonths, format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { db } from '../firebase/config'
import type { Instalacion } from '../types'

const COLLECTION = 'instalaciones'

function toInstalacion(id: string, data: Record<string, unknown>): Instalacion {
  return {
    id,
    tecnicoId: data.tecnicoId as string,
    clienteId: data.clienteId as string,
    clienteNombre: data.clienteNombre as string,
    marca: data.marca as string,
    modelo: data.modelo as string,
    btu: data.btu as string,
    tipoEquipo: data.tipoEquipo as string,
    fechaInstalacion: data.fechaInstalacion as string,
    mesesGarantia: data.mesesGarantia as number,
    proximaMantencion: data.proximaMantencion as string,
    proveedor: data.proveedor as string,
    costoEquipo: data.costoEquipo as number,
    precioInstalacion: data.precioInstalacion as number,
    fotos: (data.fotos as string[]) || [],
    notas: data.notas as string,
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
  }
}

export function calcularProximaMantencion(fechaInstalacion: string): string {
  const date = typeof fechaInstalacion === 'string' ? parseISO(fechaInstalacion) : fechaInstalacion
  return format(addMonths(date, 6), 'yyyy-MM-dd', { locale: es })
}

export async function getInstalaciones(tecnicoId: string): Promise<Instalacion[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    orderBy('fechaInstalacion', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toInstalacion(d.id, d.data()))
}

export async function getInstalacionesByCliente(tecnicoId: string, clienteId: string): Promise<Instalacion[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    where('clienteId', '==', clienteId),
    orderBy('fechaInstalacion', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toInstalacion(d.id, d.data()))
}

export async function getInstalacionById(id: string): Promise<Instalacion | null> {
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return toInstalacion(snap.id, snap.data())
}

export async function createInstalacion(
  tecnicoId: string,
  data: Omit<Instalacion, 'id' | 'tecnicoId' | 'createdAt' | 'updatedAt' | 'proximaMantencion'>
) {
  const proximaMantencion = calcularProximaMantencion(data.fechaInstalacion)
  const now = new Date()
  const docRef = await addDoc(collection(db, COLLECTION), {
    tecnicoId,
    clienteId: data.clienteId,
    clienteNombre: data.clienteNombre,
    marca: data.marca,
    modelo: data.modelo,
    btu: data.btu,
    tipoEquipo: data.tipoEquipo,
    fechaInstalacion: data.fechaInstalacion,
    mesesGarantia: data.mesesGarantia,
    proximaMantencion,
    proveedor: data.proveedor,
    costoEquipo: data.costoEquipo,
    precioInstalacion: data.precioInstalacion,
    fotos: data.fotos ?? [],
    notas: data.notas ?? '',
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  })
  return docRef.id
}

export async function updateInstalacion(
  id: string,
  data: Partial<Pick<Instalacion, 'marca' | 'modelo' | 'btu' | 'tipoEquipo' | 'fechaInstalacion' | 'mesesGarantia' | 'proveedor' | 'costoEquipo' | 'precioInstalacion' | 'fotos' | 'notas' | 'clienteNombre'>>
) {
  const payload: Record<string, unknown> = { ...data, updatedAt: Timestamp.fromDate(new Date()) }
  if (data.fechaInstalacion) payload.proximaMantencion = calcularProximaMantencion(data.fechaInstalacion)
  await updateDoc(doc(db, COLLECTION, id), payload)
}

export async function deleteInstalacion(id: string) {
  await deleteDoc(doc(db, COLLECTION, id))
}
