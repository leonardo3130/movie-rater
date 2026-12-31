import { useNavigate } from 'react-router'
import { useGroupsStore } from '@src/stores/groups-store'

/** Opens the dashboard on the given group. */
export function useEnterGroup() {
  const navigate = useNavigate()
  const setCurrentGroup = useGroupsStore((s) => s.setCurrentGroup)

  return (groupId: string) => {
    setCurrentGroup(groupId)
    navigate('/dashboard')
  }
}
