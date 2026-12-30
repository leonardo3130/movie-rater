import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { GroupMemberDto } from '@src/types/groups'
import { useAuthStore } from '@src/stores/auth-store'
import { useI18n } from '@src/i18n/use-i18n'
import {
  useCancelInvitation,
  useRemoveMember,
  useTransferOwnership,
} from '../hooks/use-manage-members'
import type { GroupDialogProps } from './group-dialog-props'
import { MemberAvatar } from './MemberAvatar'
import { PendingAvatar } from './PendingAvatar'

interface Confirmation {
  action: 'remove' | 'transfer'
  member: GroupMemberDto
}

export function MembersDialog({ group, open, onOpenChange }: GroupDialogProps) {
  const { t, formatDate } = useI18n()
  const userId = useAuthStore((s) => s.user?.id)
  const isOwner = group.users.some((u) => u.id === userId && u.role === 'Owner')
  const [confirming, setConfirming] = useState<Confirmation | null>(null)
  const removeMember = useRemoveMember(group.id)
  const transferOwnership = useTransferOwnership(group.id)
  const cancelInvitation = useCancelInvitation()
  const pending = removeMember.isPending || transferOwnership.isPending

  const handleOpenChange = (next: boolean) => {
    if (!next) setConfirming(null)
    onOpenChange(next)
  }

  const confirm = ({ action, member }: Confirmation) => {
    const mutation = action === 'remove' ? removeMember : transferOwnership
    mutation.mutate(member, { onSettled: () => setConfirming(null) })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="pr-8 break-words">
            {t('groups.members.title', { name: group.name })}
          </DialogTitle>
        </DialogHeader>

        <ul className="divide-y">
          {group.users.map((member) => (
            <li key={member.id} className="py-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <MemberAvatar userId={member.id} username={member.username} decorative />
                <div className="min-w-0 flex-1 basis-32">
                  <p className="truncate text-base font-semibold">
                    {member.username}
                    {member.id === userId && (
                      <span className="font-normal text-muted-foreground"> ({t('common.you')})</span>
                    )}
                  </p>
                  {member.role === 'Owner' && (
                    <p className="text-gold">{t('groups.members.owner')}</p>
                  )}
                </div>
                {isOwner && member.id !== userId && confirming?.member.id !== member.id && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={pending}
                      aria-label={t('groups.members.makeOwnerAria', { name: member.username })}
                      onClick={() => setConfirming({ action: 'transfer', member })}
                    >
                      {t('groups.members.makeOwner')}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={pending}
                      aria-label={t('groups.members.removeAria', { name: member.username })}
                      className="text-destructive hover:text-destructive"
                      onClick={() => setConfirming({ action: 'remove', member })}
                    >
                      {t('common.remove')}
                    </Button>
                  </div>
                )}
              </div>
              {confirming?.member.id === member.id && (
                <div role="group" className="mt-3 space-y-3 rounded-lg bg-muted p-3">
                  <p>
                    {t(
                      confirming.action === 'remove'
                        ? 'groups.members.confirmRemove'
                        : 'groups.members.confirmTransfer',
                      { name: member.username },
                    )}
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button
                      autoFocus
                      variant="ghost"
                      size="sm"
                      disabled={pending}
                      onClick={() => setConfirming(null)}
                    >
                      {t('common.cancel')}
                    </Button>
                    <Button
                      variant={confirming.action === 'remove' ? 'destructive' : 'default'}
                      size="sm"
                      disabled={pending}
                      onClick={() => confirm(confirming)}
                    >
                      {pending && <Loader2 className="animate-spin" />}
                      {confirming.action === 'remove'
                        ? t('common.remove')
                        : t('groups.members.makeOwner')}
                    </Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>

        {group.pendingInvitations.length > 0 && (
          <section>
            <h3 className="text-base font-bold">{t('groups.members.pendingTitle')}</h3>
            <ul className="divide-y">
              {group.pendingInvitations.map((invitation) => (
                <li key={invitation.id} className="flex items-center gap-3 py-3">
                  <PendingAvatar username={invitation.inviteeUsername} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-semibold">{invitation.inviteeUsername}</p>
                    <p className="text-muted-foreground">
                      {t('groups.members.invitedBy', {
                        name: invitation.inviterUsername,
                        date: formatDate(invitation.expiresAt, { day: 'numeric', month: 'long' }),
                      })}
                    </p>
                  </div>
                  {(isOwner || invitation.inviterUserId === userId) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={cancelInvitation.isPending}
                      aria-label={t('groups.members.cancelInviteAria', {
                        name: invitation.inviteeUsername,
                      })}
                      onClick={() => cancelInvitation.mutate(invitation.id)}
                    >
                      {t('groups.members.cancelInvite')}
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </DialogContent>
    </Dialog>
  )
}
