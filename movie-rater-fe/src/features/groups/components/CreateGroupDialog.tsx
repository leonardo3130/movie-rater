import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { GroupDto } from '@src/types/groups'
import { useI18n } from '@src/i18n/use-i18n'
import { useCreateGroup } from '../hooks/use-create-group'
import { GroupNameForm } from './GroupNameForm'
import { InviteDialog } from './InviteDialog'

interface CreateGroupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Creates a group, then goes straight to inviting people into it. */
export function CreateGroupDialog({ open, onOpenChange }: CreateGroupDialogProps) {
  const { t } = useI18n()
  const createGroup = useCreateGroup()
  const [created, setCreated] = useState<GroupDto | null>(null)
  const [inviting, setInviting] = useState(false)

  const handleSubmit = (groupName: string) =>
    createGroup.mutate(
      { groupName },
      {
        onSuccess: (group) => {
          setCreated(group)
          onOpenChange(false)
          setInviting(true)
        },
      },
    )

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('groups.nameDialog.createTitle')}</DialogTitle>
            <DialogDescription>{t('groups.nameDialog.createDescription')}</DialogDescription>
          </DialogHeader>
          <GroupNameForm
            submitLabel={t('groups.create')}
            pending={createGroup.isPending}
            onSubmit={handleSubmit}
            onCancel={() => onOpenChange(false)}
          />
        </DialogContent>
      </Dialog>
      {created && (
        <InviteDialog group={created} justCreated open={inviting} onOpenChange={setInviting} />
      )}
    </>
  )
}
