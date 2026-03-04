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
  deleteField,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { uploadProductImage, deleteStorageByPath } from './storage'
import type { Producto } from '../types'

const COLLECTION = 'productos'

function toProducto(id: string, data: Record<string, unknown>): Producto {
  return {
    id,
    tecnicoId: data.tecnicoId as string,
    nombre: data.nombre as string,
    marca: (data.marca as string) ?? '',
    modelo: (data.modelo as string) ?? '',
    btu: (data.btu as number) ?? 0,
    tipo: (data.tipo as string) ?? '',
    descripcion: (data.descripcion as string) ?? '',
    precioLista: (data.precioLista as number) ?? 0,
    costo: data.costo as number | undefined,
    stockDisponible: data.stockDisponible as number | undefined,
    destacado: data.destacado === true,
    visible: data.visible !== false,
    imagenUrl: data.imagenUrl as string | undefined,
    imagenPath: data.imagenPath as string | undefined,
    createdAt: (data.createdAt as Timestamp)?.toDate?.() ?? new Date(),
    updatedAt: (data.updatedAt as Timestamp)?.toDate?.() ?? new Date(),
  }
}

export type ProductoCreate = Omit<
  Producto,
  'id' | 'tecnicoId' | 'createdAt' | 'updatedAt'
>

export type ProductoUpdate = Partial<
  Pick<
    Producto,
    | 'nombre'
    | 'marca'
    | 'modelo'
    | 'btu'
    | 'tipo'
    | 'descripcion'
    | 'precioLista'
    | 'costo'
    | 'stockDisponible'
    | 'destacado'
    | 'visible'
    | 'imagenUrl'
    | 'imagenPath'
  >
>

/** Lista todos los productos del técnico (dashboard). */
export async function getProductos(tecnicoId: string): Promise<Producto[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    orderBy('updatedAt', 'desc')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toProducto(d.id, d.data()))
}

/** Lista productos visibles (sitio público). La query filtra por visible==true para que las reglas de Firestore permitan la lectura sin auth. */
export async function getProductosVisibles(
  tecnicoId: string
): Promise<Producto[]> {
  const q = query(
    collection(db, COLLECTION),
    where('tecnicoId', '==', tecnicoId),
    where('visible', '==', true),
    orderBy('nombre')
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => toProducto(d.id, d.data()))
}

/** Un producto destacado (el más reciente entre visibles y destacados). */
export async function getProductoDestacado(
  tecnicoId: string
): Promise<Producto | null> {
  const list = await getProductosVisibles(tecnicoId)
  const destacados = list.filter((p) => p.destacado)
  if (destacados.length === 0) return null
  return destacados.sort(
    (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
  )[0]
}

export async function getProductoById(id: string): Promise<Producto | null> {
  const snap = await getDoc(doc(db, COLLECTION, id))
  if (!snap.exists()) return null
  return toProducto(snap.id, snap.data())
}

export async function createProducto(
  tecnicoId: string,
  data: ProductoCreate
): Promise<string> {
  const now = new Date()
  const payload = {
    tecnicoId,
    nombre: data.nombre,
    marca: data.marca ?? '',
    modelo: data.modelo ?? '',
    btu: data.btu ?? 0,
    tipo: data.tipo ?? '',
    descripcion: data.descripcion ?? '',
    precioLista: data.precioLista ?? 0,
    costo: data.costo ?? null,
    stockDisponible: data.stockDisponible ?? null,
    destacado: data.destacado ?? false,
    visible: data.visible ?? true,
    imagenUrl: data.imagenUrl ?? null,
    imagenPath: data.imagenPath ?? null,
    createdAt: Timestamp.fromDate(now),
    updatedAt: Timestamp.fromDate(now),
  }
  const docRef = await addDoc(collection(db, COLLECTION), payload)
  return docRef.id
}

export async function updateProducto(
  id: string,
  data: ProductoUpdate
): Promise<void> {
  const update: Record<string, unknown> = {
    updatedAt: Timestamp.fromDate(new Date()),
  }
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined) {
      update[key] = deleteField()
    } else {
      update[key] = value
    }
  }
  await updateDoc(doc(db, COLLECTION, id), update)
}

export async function deleteProducto(id: string): Promise<void> {
  const p = await getProductoById(id)
  if (p?.imagenPath) {
    await deleteStorageByPath(p.imagenPath)
  }
  await deleteDoc(doc(db, COLLECTION, id))
}

/** Sube imagen y devuelve { url, path }. Llamar después createProducto o antes de updateProducto. */
export async function uploadImageForProduct(
  tecnicoId: string,
  productoId: string,
  file: File
): Promise<{ url: string; path: string }> {
  return uploadProductImage(tecnicoId, productoId, file)
}
