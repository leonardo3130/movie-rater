import { Menu } from '@base-ui/react/menu'
import { MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { MessageKey } from '@src/i18n'
import type { GroupDto } from '@src/types/groups'
import { useI18n } from '@src/i18n/use-i18n'

export type GroupMenuAction = 'members' | 'rename' | 'leave' | 'delete'

const LABELS: Record<GroupMenuAction, MessageKey> = {
  members: 'groups.membersAction',
  rename: 'groups.rename',
  leave: 'groups.leave',
  delete: 'groups.delete',
}

interface GroupMenuProps {
  group: GroupDto
  isOwner: boolean
  onSelect: (action: GroupMenuAction) => void
}

export function GroupMenu({ group, isOwner, onSelect }: GroupMenuProps) {
  const { t } = useI18n()
  const actions: GroupMenuAction[] = ['members']
  if (isOwner) actions.push('rename')
  // Whoever is alone can only delete the group
  if (group.users.length > 1) actions.push('leave')
  if (isOwner) actions.push('delete')

  return (
    <Menu.Root>
      <Menu.Trigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t('groups.menuAria', { name: group.name })}
          />
        }
      >
        <MoreHorizontal className="size-5" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={8} className="z-50">
          <Menu.Popup className="min-w-48 rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none">
            {actions.map((action) => (
              <Menu.Item
                key={action}
                onClick={() => onSelect(action)}
                className={cn(
                  'flex cursor-pointer items-center rounded-md px-3 py-2.5 outline-none data-highlighted:bg-accent',
                  action === 'delete' && 'text-destructive',
                )}
              >
                {t(LABELS[action])}
              </Menu.Item>
            ))}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
