import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useI18n } from '@src/i18n/use-i18n'
import { useRenameGroup } from '../hooks/use-rename-group'
import type { GroupDialogProps } from './group-dialog-props'
import { GroupNameForm } from './GroupNameForm'

export function RenameGroupDialog({ group, open, onOpenChange }: GroupDialogProps) {
  const { t } = useI18n()
  const rename = useRenameGroup(group.id)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t('groups.nameDialog.renameTitle')}</DialogTitle>
        </DialogHeader>
        <GroupNameForm
          defaultName={group.name}
          submitLabel={t('common.saveChanges')}
          pending={rename.isPending}
          onSubmit={(name) => rename.mutate(name, { onSuccess: () => onOpenChange(false) })}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}
