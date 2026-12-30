import { useEffect } from 'react'
import { getCurrentUser } from '../api/endpoints/auth'
import { useAuthStore } from '../stores/auth-store'

/** Loads the user of a stored session. Returns true until it is known whether it still works. */
export function useSessionBoot(): boolean {
  const booting = useAuthStore((s) => s.status === 'idle')
  const setUser = useAuthStore((s) => s.setUser)
  const clear = useAuthStore((s) => s.clear)

  useEffect(() => {
    if (booting) getCurrentUser().then(setUser).catch(clear)
  }, [booting, setUser, clear])

  return booting
}
