import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { InstallAppButton } from '@src/features/pwa/components/InstallAppButton'
import { useI18n } from '@src/i18n/use-i18n'
import { useNavItems } from '../hooks/use-nav-items'
import { BrandLink } from './BrandLink'
import { LanguageSwitcher } from './LanguageSwitcher'
import { MobileNav } from './MobileNav'
import { UserMenu } from './UserMenu'

export function TopBar() {
  const navItems = useNavItems()
  const { t } = useI18n()

  return (
    <header className="sticky top-0 z-30 bg-background/95">
      <div className="mx-auto flex h-16 w-full max-w-[90rem] items-center gap-3 px-6 xl:gap-7">
        <div className="xl:hidden">
          <MobileNav />
        </div>
        <BrandLink />

        <nav aria-label={t('nav.primary')} className="hidden items-center gap-5 xl:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex h-11 items-center text-[0.9375rem] whitespace-nowrap transition-colors hover:text-foreground',
                  isActive ? 'font-bold text-foreground' : 'font-medium text-muted-foreground',
                )
              }
            >
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <div className="hidden xl:block">
            <InstallAppButton iconOnly />
          </div>
          <LanguageSwitcher />
          <div className="hidden xl:block">
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  )
}
