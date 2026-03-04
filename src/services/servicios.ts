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
import type { Servicio, TipoServicio } from '../types'

const COLLECTION = 'servicios'

function toServicio(id: string, data: Record<string, unknown>): Servicio {
  return {
    id,
    tecnicoId: data.tecnicoId as string,
    clienteId: data.clienteId as string,
    clienteNombre: data.clienteNombre as string,
    tipo: data.tipo as TipoServicio,
    fecha: data.fecha as string,
    descripcion: data.descripcion as string,
    costo: data.costo as number,
    insumosUsados: data.insumosUsados as string,
    instalacionId: data.instalacionId as string,
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
  }
}

export async function getServicios(tecnicoId: string): Promise<Servicio[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    orderBy('fecha', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toServicio(d.id, d.data()))
}

export async function getServiciosByCliente(tecnicoId: string, clienteId: string): Promise<Servicio[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    where('clienteId', '==', clienteId),
    orderBy('fecha', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toServicio(d.id, d.data()))
}

export async function getServicioById(id: string): Promise<Servicio | null> {
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return toServicio(snap.id, snap.data())
}

export async function createServicio(
  tecnicoId: string,
  data: Omit<Servicio, 'id' | 'tecnicoId' | 'createdAt' | 'updatedAt'>
) {
  const now = new Date()
  const docRef = await addDoc(collection(db, COLLECTION), {
    tecnicoId,
    clienteId: data.clienteId,
    clienteNombre: data.clienteNombre,
    tipo: data.tipo,
    fecha: data.fecha,
    descripcion: data.descripcion,
    costo: data.costo,
    insumosUsados: data.insumosUsados ?? '',
    instalacionId: data.instalacionId ?? '',
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  })
  return docRef.id
}

export async function updateServicio(
  id: string,
  data: Partial<Pick<Servicio, 'tipo' | 'fecha' | 'descripcion' | 'costo' | 'insumosUsados' | 'clienteNombre'>>
) {
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: Timestamp.fromDate(new Date()),
  })
}

export async function deleteServicio(id: string) {
  await deleteDoc(doc(db, COLLECTION, id))
}
