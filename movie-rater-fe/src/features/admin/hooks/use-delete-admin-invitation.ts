import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { deleteAdminInvitation } from '@src/api/endpoints/admin'
import { getApiErrorMessage } from '@src/api/errors'
import { t } from '@src/stores/locale-store'

export function useDeleteAdminInvitation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteAdminInvitation,
    onSuccess: () => {
      toast.success(t('admin.invitations.deleted'))
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, t('admin.invitations.deleteFailed')))
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'invitations'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'groups'] })
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] })
      // The admin may be a member of that group, or the person invited
      queryClient.invalidateQueries({ queryKey: ['user-groups'] })
      queryClient.invalidateQueries({ queryKey: ['group-invitations'] })
    },
  })
}
