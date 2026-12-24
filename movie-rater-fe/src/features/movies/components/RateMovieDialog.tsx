import { RatingDialog } from './RatingDialog'
import { useCreateRating } from '../hooks/use-create-rating'
import { useUpdateRating } from '../hooks/use-update-rating'
import { useAuthStore } from '../../../stores/auth-store'
import type { RatingResponseDto } from '@src/types/rating'
import { useI18n } from '@src/i18n/use-i18n'

interface RateMovieDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  watchSessionId: string
  title: string
  posterUrl: string | null
  existingRating?: RatingResponseDto | null
}

export function RateMovieDialog({
  open,
  onOpenChange,
  watchSessionId,
  title,
  posterUrl,
  existingRating,
}: RateMovieDialogProps) {
  const user = useAuthStore((s) => s.user)
  const { t } = useI18n()
  const createRating = useCreateRating()
  const updateRating = useUpdateRating()

  const isEditing = !!existingRating
  const isOwnRating = existingRating?.userId === user?.id

  const handleSubmit = (values: { ratingValue: number; review: string | null }) => {
    const mutation = isEditing && isOwnRating ? updateRating : createRating
    mutation.mutate({ watchSessionId, ...values }, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <RatingDialog
      open={open}
      onOpenChange={onOpenChange}
      heading={isEditing ? t('movies.ratingDialog.editTitle') : t('movies.ratingDialog.rateTitle')}
      description={
        isEditing
          ? t('movies.ratingDialog.editDescription')
          : t('movies.ratingDialog.rateDescription')
      }
      title={title}
      posterUrl={posterUrl}
      initialValue={existingRating}
      cancelLabel={isEditing ? t('common.cancel') : t('movies.ratingDialog.skip')}
      submitLabel={isEditing ? t('movies.ratingDialog.update') : t('movies.ratingDialog.submit')}
      pending={createRating.isPending || updateRating.isPending}
      onSubmit={handleSubmit}
    />
  )
}
