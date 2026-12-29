import { useNavigate } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logout } from '@src/api/endpoints/auth'
import { useAuthStore } from '@src/stores/auth-store'

export function useLogout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const clear = useAuthStore((s) => s.clear)

  return useMutation({
    mutationFn: logout,
    onSettled: async () => {
      // Leave the protected tree before clearing auth, otherwise ProtectedRoute
      // redirects first and appends the current page as `redirect`.
      await navigate('/login', { replace: true, flushSync: true })
      clear()
      queryClient.invalidateQueries()
    },
  })
}
