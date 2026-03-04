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
import type { Cliente } from '../types'

const COLLECTION = 'clientes'

function toCliente(id: string, data: Record<string, unknown>): Cliente {
  return {
    id,
    tecnicoId: data.tecnicoId as string,
    nombre: data.nombre as string,
    telefono: data.telefono as string,
    correo: data.correo as string,
    direccion: data.direccion as string,
    notas: (data.notas as string) || '',
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
  }
}

export async function getClientes(tecnicoId: string): Promise<Cliente[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    orderBy('nombre')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toCliente(d.id, d.data()))
}

export async function getClienteById(id: string): Promise<Cliente | null> {
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return toCliente(snap.id, snap.data())
}

export async function createCliente(tecnicoId: string, data: Omit<Cliente, 'id' | 'tecnicoId' | 'createdAt' | 'updatedAt'>) {
  const now = new Date()
  const docRef = await addDoc(collection(db, COLLECTION), {
    tecnicoId,
    nombre: data.nombre,
    telefono: data.telefono,
    correo: data.correo,
    direccion: data.direccion,
    notas: data.notas ?? '',
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  })
  return docRef.id
}

export async function updateCliente(id: string, data: Partial<Pick<Cliente, 'nombre' | 'telefono' | 'correo' | 'direccion' | 'notas'>>) {
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: Timestamp.fromDate(new Date()),
  })
}

export async function deleteCliente(id: string) {
  await deleteDoc(doc(db, COLLECTION, id))
}
