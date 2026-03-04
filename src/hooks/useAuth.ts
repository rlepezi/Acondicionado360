import { useState, useEffect } from 'react'
import type { User } from 'firebase/auth'
import { subscribeAuth, getUserProfile } from '../services/auth'
import type { UserProfile } from '../types'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsub = subscribeAuth(async (u) => {
      setUser(u ?? null)
      if (u) {
        try {
          const p = await getUserProfile(u.uid)
          setProfile(p)
        } catch {
          setProfile(null)
        }
      } else {
        setProfile(null)
      }
      setLoading(false)
    })
    return () => unsub()
  }, [])

  const tecnicoId = user?.uid ?? null
  return { user, profile, tecnicoId, loading }
}
