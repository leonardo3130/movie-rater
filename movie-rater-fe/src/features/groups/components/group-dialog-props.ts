import type { GroupDto } from '@src/types/groups'

export interface GroupDialogProps {
  group: GroupDto
  open: boolean
  onOpenChange: (open: boolean) => void
}
