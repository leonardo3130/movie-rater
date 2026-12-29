import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { GroupDto } from '@src/types/groups'
import { useI18n } from '@src/i18n/use-i18n'

const MEMBER_COLORS = ['bg-[#c98a2b]', 'bg-[#3e8e7e]', 'bg-[#c4657a]', 'bg-[#5b8ac4]', 'bg-[#a3a04a]']

interface GroupBarProps {
  groups: GroupDto[]
  selected: GroupDto
  onSelect: (groupId: string) => void
}

/** Group picker, with the people in the selected group. */
export function GroupBar({ groups, selected, onSelect }: GroupBarProps) {
  const { t } = useI18n()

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
      <ul className="flex flex-wrap gap-2">
        {selected.users.map((user, i) => (
          <li
            key={user.id}
            title={user.username}
            className={`flex size-10 items-center justify-center rounded-lg text-lg font-extrabold text-background ${MEMBER_COLORS[i % MEMBER_COLORS.length]}`}
          >
            <span aria-hidden="true">{user.username.charAt(0).toUpperCase()}</span>
            <span className="sr-only">{user.username}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
