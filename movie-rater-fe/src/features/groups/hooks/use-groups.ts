import { useQuery } from '@tanstack/react-query'
import { getGroups } from '@src/api/endpoints/group'

export function useGroups() {
  return useQuery({
    queryKey: ['user-groups'],
    queryFn: getGroups,
  })
}
