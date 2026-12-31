import { useQuery } from '@tanstack/react-query'
import { getReceivedInvitations } from '@src/api/endpoints/group'

/** Invitations waiting for an answer. Checked regularly, since nothing else announces them. */
export function useReceivedInvitations() {
  return useQuery({
    queryKey: ['group-invitations'],
    queryFn: getReceivedInvitations,
    refetchInterval: 60_000,
    refetchOnWindowFocus: 'always',
  })
}
