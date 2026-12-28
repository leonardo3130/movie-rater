import { useState } from 'react'
import { NavLink } from 'react-router'
import { LogOut, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { InstallAppButton } from '@src/features/pwa/components/InstallAppButton'
import { useAuthStore } from '@src/stores/auth-store'
import { useI18n } from '@src/i18n/use-i18n'
import { useLogout } from '../hooks/use-logout'
import { useNavItems } from '../hooks/use-nav-items'
import { BrandLink } from './BrandLink'
import { UserAvatar } from './UserAvatar'

/** Navigation for screens too narrow to fit every link in the top bar. */
export function MobileNav() {
  const [open, setOpen] = useState(false)
  const user = useAuthStore((s) => s.user)
  const navItems = useNavItems()
  const logout = useLogout()
  const { t } = useI18n()
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" className="-ml-2" aria-label={t('nav.openMenu')} />}
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="gap-0 overflow-y-auto">
        <SheetTitle className="sr-only">{t('nav.primary')}</SheetTitle>
        <div className="flex h-16 shrink-0 items-center px-5">
          <BrandLink onClick={close} />
        </div>

        <nav aria-label={t('nav.primary')} className="flex flex-col px-2 py-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={close}
              className={({ isActive }) =>
                cn(
                  'flex min-h-12 items-center rounded-lg px-3 text-lg transition-colors hover:bg-accent',
                  isActive ? 'font-bold text-gold' : 'font-medium',
                )
              }
            >
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-3 border-t p-5">
          <InstallAppButton />
          <div className="flex items-center gap-3">
            <UserAvatar username={user?.username} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{user?.username ?? t('common.user')}</p>
              <p className="truncate text-muted-foreground">{user?.email}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('common.logout')}
              title={t('common.logout')}
              onClick={() => logout.mutate()}
            >
              <LogOut />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{t('app.by')}</p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
