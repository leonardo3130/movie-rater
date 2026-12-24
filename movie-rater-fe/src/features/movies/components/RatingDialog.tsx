import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { MoviePoster } from './MoviePoster'
import { Stars } from './Stars'
import { createRatingSchema, type CreateRatingFormValues } from '../schemas/rating.schema'
import { useI18n } from '@src/i18n/use-i18n'

interface RatingFormProps {
  initialValue?: { ratingValue: number; review: string | null } | null
  cancelLabel: string
  submitLabel: string
  pending: boolean
  onCancel: () => void
  onSubmit: (data: { ratingValue: number; review: string | null }) => void
}

interface RatingDialogProps extends Omit<RatingFormProps, 'onCancel'> {
  open: boolean
  onOpenChange: (open: boolean) => void
  heading: string
  description: string
  title: string
  posterUrl: string | null
}

/** Rating form in a dialog. It knows nothing about what is rated or how it is saved. */
export function RatingDialog({
  open,
  onOpenChange,
  heading,
  description,
  title,
  posterUrl,
  ...formProps
}: RatingDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-muted/50">
          <div className="w-12 shrink-0">
            <MoviePoster src={posterUrl} alt={title} />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm leading-tight line-clamp-2">{title}</p>
          </div>
        </div>

        {/* Mounted only while the dialog is open, so it always starts from the saved rating */}
        <RatingForm {...formProps} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function RatingForm({
  initialValue,
  cancelLabel,
  submitLabel,
  pending,
  onCancel,
  onSubmit,
}: RatingFormProps) {
  const { t } = useI18n()
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateRatingFormValues>({
    resolver: zodResolver(createRatingSchema),
    defaultValues: {
      ratingValue: initialValue?.ratingValue ?? 0,
      review: initialValue?.review ?? '',
    },
  })

  return (
    <form
      onSubmit={handleSubmit(({ ratingValue, review }) =>
        onSubmit({ ratingValue, review: review || null }),
      )}
      className="space-y-6"
    >
      <Controller
        control={control}
        name="ratingValue"
        render={({ field }) => (
          <div className="space-y-3">
            <p className="text-sm font-medium text-center">
              {t('movies.ratingDialog.yourRatingLabel')}{' '}
              <span className="text-yellow-500 font-bold">{field.value}/10</span>
            </p>
            <div className="flex justify-center">
              <Stars value={field.value} onChange={field.onChange} size="lg" />
            </div>
            {errors.ratingValue && (
              <p className="text-xs text-destructive text-center">{errors.ratingValue.message}</p>
            )}
          </div>
        )}
      />

      <div className="space-y-2">
        <label htmlFor="review" className="text-sm font-medium">
          {t('movies.ratingDialog.reviewOptional')}
        </label>
        <textarea
          id="review"
          rows={4}
          placeholder={t('movies.ratingDialog.reviewPlaceholder')}
          aria-invalid={!!errors.review}
          className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-none"
          {...register('review')}
        />
        {errors.review && <p className="text-xs text-destructive">{errors.review.message}</p>}
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={pending}>
          {cancelLabel}
        </Button>
        <Button type="submit" size="sm" disabled={pending}>
          {pending && (
            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-1" />
          )}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
