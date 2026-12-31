import { createGroup } from '@src/api/endpoints/group'
import { useGroupsStore } from '@src/stores/groups-store'
import { useGroupAction } from './use-group-action'

/** The new group becomes the current one. */
export function useCreateGroup() {
  const setCurrentGroup = useGroupsStore((s) => s.setCurrentGroup)

  return useGroupAction(createGroup, {
    failed: 'groups.toast.createFailed',
    onSuccess: (group) => setCurrentGroup(group.id),
  })
}
