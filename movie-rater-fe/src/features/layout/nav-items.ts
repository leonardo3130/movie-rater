import type { MessageKey } from '@src/i18n'

export interface NavItem {
  labelKey: MessageKey
  path: string
}

export const GROUPS_PATH = '/groups'

export const NAV_ITEMS: NavItem[] = [
  { labelKey: 'nav.dashboard', path: '/dashboard' },
  { labelKey: 'nav.movies', path: '/movies' },
  { labelKey: 'nav.tvShows', path: '/tv' },
  { labelKey: 'nav.lists', path: '/lists' },
  { labelKey: 'nav.watchHistory', path: '/watch-history' },
  { labelKey: 'nav.ratings', path: '/ratings' },
  { labelKey: 'nav.favorites', path: '/favorites' },
  { labelKey: 'nav.watchlist', path: '/watchlist' },
  { labelKey: 'nav.groups', path: GROUPS_PATH },
]

export const ADMIN_NAV_ITEM: NavItem = { labelKey: 'nav.admin', path: '/admin' }
