import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface GroupsState {
  /** The group the dashboard opens on. It may no longer exist: look it up before using it. */
  currentGroup: string | null
  setCurrentGroup: (groupId: string | null) => void
}

export const useGroupsStore = create<GroupsState>()(
  persist(
    (set) => ({
      currentGroup: null,
      setCurrentGroup: (groupId) => set({ currentGroup: groupId }),
    }),
    { name: 'mr_current_group' },
  ),
)
