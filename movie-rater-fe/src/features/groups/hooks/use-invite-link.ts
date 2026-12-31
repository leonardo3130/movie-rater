import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createInviteLink, disableInviteLink, getInviteLink } from '@src/api/endpoints/group'
import { getApiErrorMessage } from '@src/api/errors'
import { t } from '@src/stores/locale-store'

/** The invite link of a group, with the ways to change it. */
export function useInviteLink(groupId: string) {
  const queryClient = useQueryClient()
  const queryKey = ['invite-link', groupId]

  const onError = (error: unknown) => {
    toast.error(getApiErrorMessage(error, t('groups.toast.linkFailed')))
    queryClient.invalidateQueries({ queryKey })
  }

  const link = useQuery({
    queryKey,
    queryFn: () => getInviteLink(groupId),
    // Somebody else may have replaced it
    staleTime: 0,
  })

  const create = useMutation({
    mutationFn: (regenerate: boolean) => createInviteLink(groupId, regenerate),
    onSuccess: (data, regenerate) => {
      queryClient.setQueryData(queryKey, data)
      if (regenerate) toast.success(t('groups.toast.linkReplaced'))
    },
    onError,
  })

  const disable = useMutation({
    mutationFn: () => disableInviteLink(groupId),
    onSuccess: () => {
      queryClient.setQueryData(queryKey, null)
      toast.success(t('groups.toast.linkDisabled'))
    },
    onError,
  })

  return { link, create, disable }
}
