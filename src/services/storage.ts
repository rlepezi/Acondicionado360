import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage'
import { storage } from '../firebase/config'

const PREFIX_INSTALACIONES = 'instalaciones'
const PREFIX_PRODUCTOS = 'productos'

export async function uploadInstalacionPhoto(
  tecnicoId: string,
  instalacionId: string,
  file: File
): Promise<string> {
  const name = `${Date.now()}_${file.name.replace(/\s/g, '_')}`
  const path = `${PREFIX_INSTALACIONES}/${tecnicoId}/${instalacionId}/${name}`
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, file)
  return getDownloadURL(storageRef)
}

/** Sube imagen de producto. Retorna { url, path } para guardar en Firestore. */
export async function uploadProductImage(
  tecnicoId: string,
  productoId: string,
  file: File
): Promise<{ url: string; path: string }> {
  const name = `${Date.now()}_${file.name.replace(/\s/g, '_')}`
  const path = `${PREFIX_PRODUCTOS}/${tecnicoId}/${productoId}/${name}`
  const storageRef = ref(storage, path)
  await uploadBytes(storageRef, file)
  const url = await getDownloadURL(storageRef)
  return { url, path }
}

/** Elimina un archivo de Storage por su path (ej. imagenPath del producto). */
export async function deleteStorageByPath(path: string): Promise<void> {
  try {
    const storageRef = ref(storage, path)
    await deleteObject(storageRef)
  } catch {
    // Si falla (ej. ya no existe), ignorar
  }
}

export async function deletePhoto(url: string): Promise<void> {
  try {
    const refFromUrl = ref(storage, url)
    await deleteObject(refFromUrl)
  } catch {
    // Si falla (ej. URL no es de nuestro bucket), ignorar
  }
}
