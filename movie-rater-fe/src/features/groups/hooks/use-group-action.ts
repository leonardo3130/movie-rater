import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { MessageKey } from '@src/i18n'
import { t } from '@src/stores/locale-store'
import { getApiErrorMessage } from '@src/api/errors'

interface GroupActionOptions<TData, TVariables> {
  /** Shown when the API gives no reason */
  failed: MessageKey
  onSuccess: (data: TData, variables: TVariables) => void
  /** For changes to who is in a group: statistics, history and shared lists change too */
  affectsContent?: boolean
}

/** A change to groups or invitations: reports failures and refreshes what depends on it. */
export function useGroupAction<TData, TVariables = void>(
  action: (variables: TVariables) => Promise<TData>,
  { failed, onSuccess, affectsContent = false }: GroupActionOptions<TData, TVariables>,
) {
  const queryClient = useQueryClient()

  const refresh = () => {
    if (affectsContent) {
      queryClient.invalidateQueries()
      return
    }
    queryClient.invalidateQueries({ queryKey: ['user-groups'] })
    queryClient.invalidateQueries({ queryKey: ['group-invitations'] })
  }

  return useMutation({
    mutationFn: action,
    onSuccess: (data, variables) => {
      onSuccess(data, variables)
      refresh()
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, t(failed)))
      // Usually somebody else changed the group meanwhile
      refresh()
    },
  })
}
