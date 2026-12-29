import { useAdminAccess } from '@src/features/admin/hooks/use-admin-access'
import { ADMIN_NAV_ITEM, NAV_ITEMS } from '../nav-items'

export function useNavItems() {
  const adminAccess = useAdminAccess()
  return adminAccess.data?.isAdmin ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS
}
