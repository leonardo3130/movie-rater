import { Menu } from '@base-ui/react/menu'
import { LogOut } from 'lucide-react'
import { useAuthStore } from '@src/stores/auth-store'
import { useI18n } from '@src/i18n/use-i18n'
import { useLogout } from '../hooks/use-logout'
import { UserAvatar } from './UserAvatar'

export function UserMenu() {
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const { t } = useI18n()

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label={t('nav.account')}
        className="flex size-10 cursor-pointer items-center justify-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserAvatar username={user?.username} />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={8} className="z-50">
          <Menu.Popup className="min-w-56 rounded-lg bg-popover p-1 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none">
            <div className="border-b px-3 py-2">
              <p className="truncate font-semibold">{user?.username ?? t('common.user')}</p>
              <p className="truncate text-muted-foreground">{user?.email}</p>
            </div>
            <Menu.Item
              onClick={() => logout.mutate()}
              className="mt-1 flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 outline-none data-highlighted:bg-accent"
            >
              <LogOut className="size-4" />
              {t('common.logout')}
            </Menu.Item>
            <p className="px-3 py-2 text-xs text-muted-foreground">{t('app.by')}</p>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
