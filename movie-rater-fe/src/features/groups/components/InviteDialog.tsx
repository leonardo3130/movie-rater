import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuthStore } from '@src/stores/auth-store'
import { useI18n } from '@src/i18n/use-i18n'
import { useGroups } from '../hooks/use-groups'
import type { GroupDialogProps } from './group-dialog-props'
import { InviteByUsername } from './InviteByUsername'
import { InviteLinkField } from './InviteLinkField'

interface InviteDialogProps extends GroupDialogProps {
  justCreated?: boolean
}

export function InviteDialog({ group, justCreated, open, onOpenChange }: InviteDialogProps) {
  const { t } = useI18n()
  const userId = useAuthStore((s) => s.user?.id)
  const groups = useGroups()
  // Who is a member or invited changes while the dialog is open
  const current = groups.data?.find((g) => g.id === group.id) ?? group
  const isOwner = current.users.some((u) => u.id === userId && u.role === 'Owner')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-8 break-words">
            {justCreated
              ? t('groups.inviteDialog.createdTitle', { name: current.name })
              : t('groups.inviteDialog.title', { name: current.name })}
          </DialogTitle>
          <DialogDescription>{t('groups.inviteDialog.description')}</DialogDescription>
        </DialogHeader>
        <InviteLinkField groupId={current.id} groupName={current.name} isOwner={isOwner} />
        <InviteByUsername group={current} />
      </DialogContent>
    </Dialog>
  )
}
