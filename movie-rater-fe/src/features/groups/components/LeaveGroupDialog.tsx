import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useI18n } from '@src/i18n/use-i18n'
import { useLeaveGroup } from '../hooks/use-leave-group'
import type { GroupDialogProps } from './group-dialog-props'

interface LeaveGroupDialogProps extends GroupDialogProps {
  /** An owner has to hand the group over first */
  isOwner: boolean
  onChooseOwner: () => void
}

export function LeaveGroupDialog({
  group,
  isOwner,
  onChooseOwner,
  open,
  onOpenChange,
}: LeaveGroupDialogProps) {
  const { t } = useI18n()
  const leave = useLeaveGroup()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 break-words">
            {t('groups.leaveDialog.title', { name: group.name })}
          </DialogTitle>
          <DialogDescription>
            {t(isOwner ? 'groups.leaveDialog.ownerDescription' : 'groups.leaveDialog.description')}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={leave.isPending}>
            {t('common.cancel')}
          </Button>
          {isOwner ? (
            <Button onClick={onChooseOwner}>{t('groups.leaveDialog.chooseOwner')}</Button>
          ) : (
            <Button
              variant="destructive"
              disabled={leave.isPending}
              onClick={() => leave.mutate(group.id, { onSuccess: () => onOpenChange(false) })}
            >
              {leave.isPending && <Loader2 className="animate-spin" />}
              {t('groups.leave')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
