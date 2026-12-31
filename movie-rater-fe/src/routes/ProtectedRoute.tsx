import { Navigate, Outlet, useLocation } from 'react-router'
import { Loader2 } from 'lucide-react'
import { useAuthStore } from '../stores/auth-store'
import { buildLoginUrl } from './redirect'
import { useSessionBoot } from './use-session-boot'

export function ProtectedRoute() {
  const location = useLocation()
  const status = useAuthStore((s) => s.status)
  const booting = useSessionBoot()

  if (status === 'unauthenticated') {
    return <Navigate to={buildLoginUrl(location.pathname + location.search)} replace />
  }

  if (booting) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return <Outlet />
}
