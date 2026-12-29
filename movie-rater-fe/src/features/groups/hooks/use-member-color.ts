import { useQuery } from '@tanstack/react-query'
import { getGroups } from '@src/api/endpoints/group'

const COLORS = ['bg-[#c98a2b]', 'bg-[#3e8e7e]', 'bg-[#c4657a]', 'bg-[#5b8ac4]', 'bg-[#a3a04a]']

/**
 * A person keeps the same color on every page: it follows their position among the
 * people in the user's groups. Whoever has left the groups gets the last color.
 */
export function useMemberColor(userId: string): string {
  const { data: position = -1 } = useQuery({
    queryKey: ['user-groups'],
    queryFn: getGroups,
    select: (groups) =>
      [...new Set(groups.flatMap((group) => group.users.map((user) => user.id)))].indexOf(userId),
  })
  return COLORS[position < 0 ? COLORS.length - 1 : position % COLORS.length]
}
