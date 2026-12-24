import { motion } from 'framer-motion'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
  useSidebar,
} from '@/components/ui/sidebar'
import { Outlet, Link, useLocation, useNavigate } from 'react-router'
import {
  LayoutDashboard,
  Film,
  Tv,
  Heart,
  Bookmark,
  UserPlus,
  LogOut,
  Clapperboard,
  Clock,
  Star,
  Library,
  ShieldCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuthStore } from '../../../stores/auth-store'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logout as logoutApi } from '../../../api/endpoints/auth'
import { cn } from '@/lib/utils'
import { useI18n } from '@src/i18n/use-i18n'
import type { MessageKey } from '@src/i18n'
import { LanguageSwitcher } from './LanguageSwitcher'
import { InstallAppButton } from '@src/features/pwa/components/InstallAppButton'
import { useAdminAccess } from '@src/features/admin/hooks/use-admin-access'

interface NavItem {
  icon: LucideIcon
  labelKey: MessageKey
  path: string
}

const NAV_ITEMS: NavItem[] = [
  { icon: LayoutDashboard, labelKey: 'nav.dashboard', path: '/dashboard' },
  { icon: Film, labelKey: 'nav.movies', path: '/movies' },
  { icon: Tv, labelKey: 'nav.tvShows', path: '/tv' },
  { icon: Library, labelKey: 'nav.lists', path: '/lists' },
  { icon: Clock, labelKey: 'nav.watchHistory', path: '/watch-history' },
  { icon: Star, labelKey: 'nav.ratings', path: '/ratings' },
  { icon: Heart, labelKey: 'nav.favorites', path: '/favorites' },
  { icon: Bookmark, labelKey: 'nav.watchlist', path: '/watchlist' },
  { icon: UserPlus, labelKey: 'nav.invitePartner', path: '/invite' },
]

const ADMIN_NAV_ITEM: NavItem = { icon: ShieldCheck, labelKey: 'nav.admin', path: '/admin' }

export function AppLayout() {
  return (
    <SidebarProvider defaultOpen={true}>
      <AppSidebar />
      <SidebarInset>
        <TopBar />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

function TopBar() {
  const { isMobile } = useSidebar()
  const { t } = useI18n()
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-sidebar-border bg-background/80 px-4 backdrop-blur-xl">
      <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
      {isMobile && (
        <Link to="/dashboard" className="flex items-center gap-2">
          <Clapperboard className="size-5 text-primary" />
          <span className="font-heading text-sm font-bold tracking-tight">
            {t('app.brand')}
          </span>
        </Link>
      )}
      <div className="ml-auto">
        <LanguageSwitcher />
      </div>
    </header>
  )
}

function AppSidebar() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const clear = useAuthStore((s) => s.clear)
  const queryClient = useQueryClient();
  const { t } = useI18n()
  const adminAccess = useAdminAccess()
  const navItems = adminAccess.data?.isAdmin ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS

  const logoutMutation = useMutation({
    mutationFn: logoutApi,
    onSettled: async () => {
      // Leave the protected tree before clearing auth, otherwise ProtectedRoute
      // redirects first and appends the current page as `redirect`.
      await navigate('/login', { replace: true, flushSync: true })
      clear()
      queryClient.invalidateQueries();
    },
  })

  const isActive = (path: string) =>
    location.pathname === path ||
    (path === '/movies' && location.pathname.startsWith('/movies/')) ||
    (path === '/tv' && location.pathname.startsWith('/tv/')) ||
    (path === '/lists' && location.pathname.startsWith('/lists/')) ||
    (path === '/watch-history' && location.pathname.startsWith('/watch-history/'))

  return (
    <Sidebar collapsible="icon" variant="sidebar" className="border-r-0">
      {/* Brand header */}
      <SidebarHeader className="px-3 py-4 group-data-[collapsible=icon]:p-1">
        <Link
          to="/dashboard"
          className="group/brand flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors hover:bg-sidebar-accent group-data-[collapsible=icon]:justify-center"
        >
          <div className="relative flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-primary/60 shadow-lg shadow-primary/20">
            <Clapperboard className="size-5 text-primary-foreground" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="font-heading text-base font-bold leading-tight tracking-tight">
              {t('app.brand')}
            </span>
            <span className="text-[0.65rem] font-medium uppercase tracking-wider text-muted-foreground">
              {t('app.by')}
            </span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const active = isActive(item.path)
                const label = t(item.labelKey)
                return (
                  <SidebarMenuItem key={item.path} className='my-1'>
                    <SidebarMenuButton
                      render={<Link to={item.path} />}
                      isActive={active}
                      tooltip={label}
                      size="lg"
                      className={cn(
                        'relative h-10 rounded-lg transition-all duration-200',
                        active
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent',
                      )}
                    >
                      <item.icon
                        className={cn(
                          'size-[1.15rem] transition-transform duration-200',
                          active ? 'ms-1.5 scale-110' : 'group-hover/menu-button:scale-105',
                        )}
                      />
                      <span className="text-sm font-medium group-data-[collapsible=icon]:hidden">{label}</span>
                    </SidebarMenuButton>
                    {active && (
                      <motion.div
                        layoutId="sidebar-active-indicator"
                        className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary "
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Footer with user profile */}
      <SidebarFooter className="p-2">
        <InstallAppButton />
        <div className="mb-1 h-px bg-sidebar-border group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:w-8" />
        <div className="group/user relative flex items-center gap-2.5 rounded-lg p-2 group-data-[collapsible=icon]:justify-center">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/60 text-sm font-semibold text-primary-foreground shadow-sm">
            {user?.username?.charAt(0)?.toUpperCase() ?? '?'}
          </div>
          <div className="flex min-w-0 flex-1 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-medium leading-tight">
              {user?.username ?? t('common.user')}
            </span>
            <span className="truncate text-xs text-muted-foreground leading-tight">
              {user?.email ?? ''}
            </span>
          </div>
          <button
            type="button"
            onClick={() => logoutMutation.mutate()}
            className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive group-data-[collapsible=icon]:hidden"
            title={t('common.logout')}
            aria-label={t('common.logout')}
          >
            <LogOut className="size-3.5" />
          </button>
        </div>
        {/* Icon-only logout for collapsed state */}
        <SidebarMenu className="group-data-[collapsible=icon]:block hidden">
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={t('common.logout')}
              onClick={() => logoutMutation.mutate()}
              className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            >
              <LogOut className="size-4" />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
