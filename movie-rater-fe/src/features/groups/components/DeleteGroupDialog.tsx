import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useI18n } from '@src/i18n/use-i18n'
import { useDeleteGroup } from '../hooks/use-delete-group'
import type { GroupDialogProps } from './group-dialog-props'

/** Deleting takes everybody's history with it, so the name has to be typed. */
export function DeleteGroupDialog({ group, open, onOpenChange }: GroupDialogProps) {
  const { t } = useI18n()
  const deleteGroup = useDeleteGroup()
  const [typedName, setTypedName] = useState('')
  const handleOpenChange = (next: boolean) => {
    if (!next) setTypedName('')
    onOpenChange(next)
  }
  const matches = typedName.trim() === group.name.trim()

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-8 break-words">
            {t('groups.deleteDialog.title', { name: group.name })}
          </DialogTitle>
          <DialogDescription>
            {group.watchSessionCount > 0
              ? t('groups.deleteDialog.description', { count: group.watchSessionCount })
              : t('groups.deleteDialog.descriptionEmpty')}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault()
            if (matches) deleteGroup.mutate(group.id, { onSuccess: () => onOpenChange(false) })
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="deleteGroupName" className="block leading-normal break-words">
              {t('groups.deleteDialog.typeName', { name: group.name })}
            </Label>
            <Input
              id="deleteGroupName"
              autoComplete="off"
              value={typedName}
              onChange={(event) => setTypedName(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => handleOpenChange(false)}
              disabled={deleteGroup.isPending}
            >
              {t('common.cancel')}
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={!matches || deleteGroup.isPending}
            >
              {deleteGroup.isPending && <Loader2 className="animate-spin" />}
              {t('groups.delete')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
