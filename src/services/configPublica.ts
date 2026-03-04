import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import type { ConfigPublica } from '../types'

const COLLECTION = 'config_publica'

export async function getConfigPublica(
  tecnicoId: string
): Promise<ConfigPublica | null> {
  const snap = await getDoc(doc(db, COLLECTION, tecnicoId))
  if (!snap.exists()) return null
  const d = snap.data()
  return {
    tecnicoId: d.tecnicoId as string,
    nombreComercial: (d.nombreComercial as string) ?? '',
    whatsapp: (d.whatsapp as string) ?? '',
  }
}

export async function setConfigPublica(
  tecnicoId: string,
  data: { nombreComercial: string; whatsapp: string }
): Promise<void> {
  await setDoc(doc(db, COLLECTION, tecnicoId), {
    tecnicoId,
    nombreComercial: data.nombreComercial,
    whatsapp: data.whatsapp,
  })
}
