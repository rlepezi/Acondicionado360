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
import type { InventarioItem } from '../types'

const COLLECTION = 'inventario'

function toItem(id: string, data: Record<string, unknown>): InventarioItem {
  return {
    id,
    tecnicoId: data.tecnicoId as string,
    nombre: data.nombre as string,
    categoria: data.categoria as string,
    stockActual: data.stockActual as number,
    stockMinimo: data.stockMinimo as number,
    proveedor: data.proveedor as string,
    costoUnitario: data.costoUnitario as number,
    unidad: data.unidad as string,
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
  }
}

export async function getInventario(tecnicoId: string): Promise<InventarioItem[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    orderBy('nombre')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toItem(d.id, d.data()))
}

export async function getInventarioBajo(tecnicoId: string): Promise<InventarioItem[]> {
  const items = await getInventario(tecnicoId)
  return items.filter((i) => i.stockActual <= i.stockMinimo)
}

export async function getInventarioById(id: string): Promise<InventarioItem | null> {
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return toItem(snap.id, snap.data())
}

export async function createInventarioItem(
  tecnicoId: string,
  data: Omit<InventarioItem, 'id' | 'tecnicoId' | 'createdAt' | 'updatedAt'>
) {
  const now = new Date()
  const docRef = await addDoc(collection(db, COLLECTION), {
    tecnicoId,
    nombre: data.nombre,
    categoria: data.categoria,
    stockActual: data.stockActual,
    stockMinimo: data.stockMinimo,
    proveedor: data.proveedor,
    costoUnitario: data.costoUnitario,
    unidad: data.unidad ?? '',
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  })
  return docRef.id
}

export async function updateInventarioItem(
  id: string,
  data: Partial<Pick<InventarioItem, 'nombre' | 'categoria' | 'stockActual' | 'stockMinimo' | 'proveedor' | 'costoUnitario' | 'unidad'>>
) {
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: Timestamp.fromDate(new Date()),
  })
}

export async function deleteInventarioItem(id: string) {
  await deleteDoc(doc(db, COLLECTION, id))
}
