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
  Timestamp,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import type { PricebookItem, PricebookItemType } from '../types/pricebook'

const COLLECTION = 'pricebook_items'

function toItem(id: string, data: Record<string, unknown>): PricebookItem {
  return {
    id,
    tecnicoId: data.tecnicoId as string,
    type: data.type as PricebookItemType,
    nombre: data.nombre as string,
    btu: data.btu as number | undefined,
    unidad: data.unidad as string | undefined,
    precioVenta: (data.precioVenta as number) ?? 0,
    costo: (data.costo as number) ?? 0,
    activo: data.activo !== false,
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
  }
}

export async function getPricebookItems(tecnicoId: string): Promise<PricebookItem[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId)
  )
  const snap = await getDocs(q)
  const items = snap.docs.map((d) => toItem(d.id, d.data()))
  items.sort((a, b) => {
    if (a.type !== b.type) return a.type.localeCompare(b.type)
    if (a.type === 'equipo') return (a.btu ?? 0) - (b.btu ?? 0)
    return a.nombre.localeCompare(b.nombre)
  })
  return items
}

export async function getPricebookByType(
  tecnicoId: string,
  type: PricebookItemType
): Promise<PricebookItem[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    where('type', '==', type),
    where('activo', '==', true)
  )
  const snap = await getDocs(q)
  const items = snap.docs.map((d) => toItem(d.id, d.data()))
  if (type === 'equipo') items.sort((a, b) => (a.btu ?? 0) - (b.btu ?? 0))
  else items.sort((a, b) => a.nombre.localeCompare(b.nombre))
  return items
}

export async function getEquiposByBtu(tecnicoId: string, btu: number): Promise<PricebookItem | null> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    where('type', '==', 'equipo'),
    where('btu', '==', btu),
    where('activo', '==', true)
  )
  const snap = await getDocs(q)
  const first = snap.docs[0]
  return first ? toItem(first.id, first.data()) : null
}

export async function getPricebookItemById(id: string): Promise<PricebookItem | null> {
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return toItem(snap.id, snap.data())
}

export async function createPricebookItem(
  tecnicoId: string,
  data: Omit<PricebookItem, 'id' | 'tecnicoId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const now = new Date()
  const docRef = await addDoc(collection(db, COLLECTION), {
    tecnicoId,
    type: data.type,
    nombre: data.nombre,
    btu: data.btu ?? null,
    unidad: data.unidad ?? null,
    precioVenta: data.precioVenta,
    costo: data.costo ?? 0,
    activo: data.activo !== false,
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  })
  return docRef.id
}

export async function updatePricebookItem(
  id: string,
  data: Partial<Pick<PricebookItem, 'type' | 'nombre' | 'btu' | 'unidad' | 'precioVenta' | 'costo' | 'activo'>>
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: Timestamp.fromDate(new Date()),
  })
}

export async function deletePricebookItem(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}
