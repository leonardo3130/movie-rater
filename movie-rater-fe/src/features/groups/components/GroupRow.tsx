import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { GroupDto } from '@src/types/groups'
import { useAuthStore } from '@src/stores/auth-store'
import { useI18n } from '@src/i18n/use-i18n'
import { useEnterGroup } from '../hooks/use-enter-group'
import { DeleteGroupDialog } from './DeleteGroupDialog'
import { GroupMenu, type GroupMenuAction } from './GroupMenu'
import { InviteDialog } from './InviteDialog'
import { LeaveGroupDialog } from './LeaveGroupDialog'
import { MemberAvatar } from './MemberAvatar'
import { MembersDialog } from './MembersDialog'
import { PendingAvatar } from './PendingAvatar'
import { RenameGroupDialog } from './RenameGroupDialog'

export function GroupRow({ group }: { group: GroupDto }) {
  const { t } = useI18n()
  const userId = useAuthStore((s) => s.user?.id)
  const enterGroup = useEnterGroup()
  const [dialog, setDialog] = useState<GroupMenuAction | 'invite' | null>(null)
  const isOwner = group.users.some((u) => u.id === userId && u.role === 'Owner')
  const dialogProps = (name: typeof dialog) => ({
    group,
    open: dialog === name,
    onOpenChange: (open: boolean) => setDialog(open ? name : null),
  })

  return (
    <li className="flex flex-wrap items-center gap-x-8 gap-y-5 py-7">
      <div className="min-w-0 flex-[1_1_18rem]">
        <h3 className="text-2xl leading-tight font-bold tracking-tight break-words sm:text-3xl">
          <button
            type="button"
            title={t('groups.openDashboard')}
            onClick={() => enterGroup(group.id)}
            className="max-w-full cursor-pointer rounded-lg text-left break-words outline-none transition-colors hover:text-gold focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {group.name}
          </button>
        </h3>
        <p className="mt-1.5 text-base text-muted-foreground">
          {t('groups.memberCount', { count: group.users.length })}
          {' · '}
          {t('groups.sessionCount', { count: group.watchSessionCount })}
        </p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {group.users.map((user) => (
          <li key={user.id}>
            <MemberAvatar userId={user.id} username={user.username} className="size-10 text-lg" />
          </li>
        ))}
        {group.pendingInvitations.map((invitation) => (
          <li key={invitation.id}>
            <PendingAvatar username={invitation.inviteeUsername} className="size-10 text-lg" />
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-1">
        <Button variant="secondary" onClick={() => setDialog('invite')}>
          <UserPlus />
          {t('groups.invite')}
        </Button>
        <GroupMenu group={group} isOwner={isOwner} onSelect={setDialog} />
      </div>

      <InviteDialog {...dialogProps('invite')} />
      <MembersDialog {...dialogProps('members')} />
      <RenameGroupDialog {...dialogProps('rename')} />
      <LeaveGroupDialog
        {...dialogProps('leave')}
        isOwner={isOwner}
        onChooseOwner={() => setDialog('members')}
      />
      <DeleteGroupDialog {...dialogProps('delete')} />
    </li>
  )
}
