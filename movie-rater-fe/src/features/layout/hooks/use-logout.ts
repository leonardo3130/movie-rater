import { useNavigate } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logout } from '@src/api/endpoints/auth'
import { useAuthStore } from '@src/stores/auth-store'
import { useGroupsStore } from '@src/stores/groups-store'

/** Signs out, then opens `destination`: a page that needs no account. */
export function useLogout(destination = '/login') {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const clear = useAuthStore((s) => s.clear)
  const setCurrentGroup = useGroupsStore((s) => s.setCurrentGroup)

  return useMutation({
    mutationFn: logout,
    onSettled: async () => {
      // Leave the protected tree before clearing auth, otherwise ProtectedRoute
      // redirects first and appends the current page as `redirect`.
      await navigate(destination, { replace: true, flushSync: true })
      clear()
      setCurrentGroup(null)
      // Whoever signs in next must not see this person's groups and invitations.
      queryClient.removeQueries({ queryKey: ['user-groups'] })
      queryClient.removeQueries({ queryKey: ['group-invitations'] })
      queryClient.invalidateQueries()
    },
  })
}
