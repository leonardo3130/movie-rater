import { toast } from 'sonner'
import { acceptInvitation, declineInvitation } from '@src/api/endpoints/group'
import type { ReceivedInvitationDto } from '@src/types/groups'
import { t } from '@src/stores/locale-store'
import { useGroupAction } from './use-group-action'
import { useEnterGroup } from './use-enter-group'

export function useAcceptInvitation() {
  const enterGroup = useEnterGroup()

  return useGroupAction((invitation: ReceivedInvitationDto) => acceptInvitation(invitation.id), {
    failed: 'groups.toast.joinFailed',
    onSuccess: ({ groupId }, invitation) => {
      toast.success(t('groups.toast.joined', { name: invitation.groupName }))
      enterGroup(groupId)
    },
    affectsContent: true,
  })
}

export function useDeclineInvitation() {
  return useGroupAction((invitation: ReceivedInvitationDto) => declineInvitation(invitation.id), {
    failed: 'groups.toast.declineFailed',
    onSuccess: () => toast.success(t('groups.toast.invitationDeclined')),
  })
}
