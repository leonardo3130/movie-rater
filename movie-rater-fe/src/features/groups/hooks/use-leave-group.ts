import { toast } from 'sonner'
import { leaveGroup } from '@src/api/endpoints/group'
import { t } from '@src/stores/locale-store'
import { useGroupAction } from './use-group-action'

export function useLeaveGroup() {
  return useGroupAction(leaveGroup, {
    failed: 'groups.toast.leaveFailed',
    onSuccess: () => toast.success(t('groups.toast.groupLeft')),
    affectsContent: true,
  })
}
