import { useAdminAccess } from '@src/features/admin/hooks/use-admin-access'
import { useReceivedInvitations } from '@src/features/groups/hooks/use-received-invitations'
import { ADMIN_NAV_ITEM, GROUPS_PATH, NAV_ITEMS, type NavItem } from '../nav-items'

export interface NavItemWithCount extends NavItem {
  /** Things waiting for the user on that page */
  count: number
}

export function useNavItems(): NavItemWithCount[] {
  const adminAccess = useAdminAccess()
  const received = useReceivedInvitations()
  const items = adminAccess.data?.isAdmin ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS

  return items.map((item) => ({
    ...item,
    count: item.path === GROUPS_PATH ? (received.data?.length ?? 0) : 0,
  }))
}
