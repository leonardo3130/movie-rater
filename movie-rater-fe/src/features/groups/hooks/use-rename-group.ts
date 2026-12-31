import { toast } from 'sonner'
import { changeGroupName } from '@src/api/endpoints/group'
import { t } from '@src/stores/locale-store'
import { useGroupAction } from './use-group-action'

export function useRenameGroup(groupId: string) {
  return useGroupAction((groupName: string) => changeGroupName(groupId, { groupName }), {
    failed: 'groups.toast.renameFailed',
    onSuccess: (group) => toast.success(t('groups.toast.groupRenamed', { name: group.name })),
  })
}
