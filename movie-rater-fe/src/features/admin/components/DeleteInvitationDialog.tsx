import { Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { AdminInvitationDto } from '@src/types/admin'
import { useI18n } from '@src/i18n/use-i18n'
import { useDeleteAdminInvitation } from '../hooks/use-delete-admin-invitation'

interface DeleteInvitationDialogProps {
  invitation: AdminInvitationDto
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DeleteInvitationDialog({
  invitation,
  open,
  onOpenChange,
}: DeleteInvitationDialogProps) {
  const { t } = useI18n()
  const deleteInvitation = useDeleteAdminInvitation()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('admin.invitations.deleteTitle')}</DialogTitle>
          <DialogDescription className="break-words">
            {t('admin.invitations.deleteSummary', {
              invitee: invitation.inviteeUsername ?? invitation.inviteeEmail,
              group: invitation.groupName ?? t('admin.invitations.deletedGroup'),
              status: t(`admin.invitations.statuses.${invitation.effectiveStatus}`),
            })}
          </DialogDescription>
          <DialogDescription render={<p />}>
            {t(
              invitation.effectiveStatus === 'Accepted'
                ? 'admin.invitations.deleteAccepted'
                : invitation.effectiveStatus === 'Pending'
                  ? 'admin.invitations.deletePending'
                  : 'admin.invitations.deleteClosed',
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={deleteInvitation.isPending}
          >
            {t('common.cancel')}
          </Button>
          <Button
            variant="destructive"
            disabled={deleteInvitation.isPending}
            onClick={() =>
              deleteInvitation.mutate(invitation.id, { onSuccess: () => onOpenChange(false) })
            }
          >
            {deleteInvitation.isPending ? <Loader2 className="animate-spin" /> : <Trash2 />}
            {t('common.delete')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
