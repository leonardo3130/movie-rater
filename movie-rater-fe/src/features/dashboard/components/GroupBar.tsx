import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { GroupDto } from '@src/types/groups'
import { useI18n } from '@src/i18n/use-i18n'
import { InviteDialog } from '../../groups/components/InviteDialog'
import { MemberAvatar } from '../../groups/components/MemberAvatar'

interface GroupBarProps {
  groups: GroupDto[]
  selected: GroupDto
  onSelect: (groupId: string) => void
}

/** Group picker, with the people in the selected group. */
export function GroupBar({ groups, selected, onSelect }: GroupBarProps) {
  const { t } = useI18n()
  const [inviting, setInviting] = useState(false)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <Select value={selected.id} onValueChange={(id) => id && onSelect(id)}>
        <SelectTrigger
          aria-label={t('dashboard.selectGroup')}
          className="w-full text-base font-semibold sm:w-auto sm:min-w-56"
        >
          <SelectValue>{selected.name}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {groups.map((group) => (
            <SelectItem key={group.id} value={group.id}>
              {group.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className="flex flex-wrap items-center gap-3">
        <ul className="flex flex-wrap gap-2">
          {selected.users.map((user) => (
            <li key={user.id}>
              <MemberAvatar userId={user.id} username={user.username} className="size-10 text-lg" />
            </li>
          ))}
        </ul>
        <Button
          variant={selected.users.length === 1 ? 'default' : 'secondary'}
          onClick={() => setInviting(true)}
        >
          <UserPlus />
          {t('groups.invite')}
        </Button>
      </div>
      <InviteDialog key={selected.id} group={selected} open={inviting} onOpenChange={setInviting} />
    </div>
  )
}
