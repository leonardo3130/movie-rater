import { toast } from 'sonner'
import { cancelInvitation, removeMember, transferOwnership } from '@src/api/endpoints/group'
import type { GroupMemberDto } from '@src/types/groups'
import { t } from '@src/stores/locale-store'
import { useGroupAction } from './use-group-action'

export function useRemoveMember(groupId: string) {
  return useGroupAction((member: GroupMemberDto) => removeMember(groupId, member.id), {
    failed: 'groups.toast.removeFailed',
    onSuccess: (_data, member) =>
      toast.success(t('groups.toast.memberRemoved', { name: member.username })),
    affectsContent: true,
  })
}

export function useTransferOwnership(groupId: string) {
  return useGroupAction((member: GroupMemberDto) => transferOwnership(groupId, member.id), {
    failed: 'groups.toast.transferFailed',
    onSuccess: (_data, member) =>
      toast.success(t('groups.toast.ownerChanged', { name: member.username })),
  })
}

export function useCancelInvitation() {
  return useGroupAction(cancelInvitation, {
    failed: 'groups.toast.cancelFailed',
    onSuccess: () => toast.success(t('groups.toast.invitationCancelled')),
  })
}
