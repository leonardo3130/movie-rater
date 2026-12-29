import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useI18n } from '@src/i18n/use-i18n'
import { useDeleteWatchSession } from '../hooks/use-delete-watch-session'

interface DeleteWatchSessionDialogProps {
  /** The dialog is open while there is a session to delete */
  sessionId: string | null
  onClose: () => void
}

export function DeleteWatchSessionDialog({ sessionId, onClose }: DeleteWatchSessionDialogProps) {
  const { t } = useI18n()
  const deleteSession = useDeleteWatchSession()

  return (
    <Dialog open={sessionId !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t('movies.watchSession.deleteTitle')}</DialogTitle>
          <DialogDescription>{t('movies.watchSession.deleteDescription')}</DialogDescription>
        </DialogHeader>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="destructive"
            disabled={deleteSession.isPending}
            onClick={() => sessionId && deleteSession.mutate(sessionId, { onSettled: onClose })}
          >
            {deleteSession.isPending && <Loader2 className="size-4 animate-spin" />}
            {t('common.delete')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
