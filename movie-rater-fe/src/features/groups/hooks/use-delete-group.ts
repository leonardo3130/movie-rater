import { toast } from 'sonner'
import { deleteGroup } from '@src/api/endpoints/group'
import { t } from '@src/stores/locale-store'
import { useGroupAction } from './use-group-action'

export function useDeleteGroup() {
  return useGroupAction(deleteGroup, {
    failed: 'groups.toast.deleteFailed',
    onSuccess: () => toast.success(t('groups.toast.groupDeleted')),
    affectsContent: true,
  })
}
