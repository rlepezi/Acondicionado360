import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  updateProfile,
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'
import type { UserProfile } from '../types'

const USERS_COLLECTION = 'users'

export async function signUp(email: string, password: string, displayName: string) {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateProfile(cred.user, { displayName })
  const profile: UserProfile = {
    id: cred.user.uid,
    tecnicoId: cred.user.uid,
    email: cred.user.email!,
    nombreComercial: displayName,
  }
  await setDoc(doc(db, USERS_COLLECTION, cred.user.uid), profile)
  return cred.user
}

export async function signIn(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password)
}

export async function signOut() {
  return firebaseSignOut(auth)
}

export function subscribeAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback)
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, USERS_COLLECTION, uid))
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as UserProfile) : null
}
