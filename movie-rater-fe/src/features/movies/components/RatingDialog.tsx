import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { PopcornBucket } from './PopcornBucket'
import { PopcornPicker } from './PopcornPicker'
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
}

/** Rating form in a dialog. It knows nothing about what is rated or how it is saved. */
export function RatingDialog({
  open,
  onOpenChange,
  heading,
  description,
  title,
  ...formProps
}: RatingDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto bg-[radial-gradient(80%_45%_at_50%_32%,#4a2a16,var(--background))] sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{heading}</DialogTitle>
          <DialogDescription className="text-foreground/80">
            <span className="font-semibold text-foreground">{title}</span>. {description}
          </DialogDescription>
        </DialogHeader>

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
  const { t, formatNumber } = useI18n()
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
          <div className="space-y-4">
            <div className="flex items-end justify-center gap-3">
              <PopcornBucket value={field.value} className="w-32 min-[24rem]:w-44" />
              <p
                aria-live="polite"
                className="w-24 text-6xl leading-[0.9] font-extrabold tracking-tight tabular-nums"
              >
                {field.value ? formatNumber(field.value) : '–'}
              </p>
            </div>
            <PopcornPicker value={field.value} onChange={field.onChange} />
            {errors.ratingValue && (
              <p className="text-xs text-destructive text-center">{errors.ratingValue.message}</p>
            )}
          </div>
        )}
      />

      <div className="space-y-2">
        <label htmlFor="review" className="block text-sm font-medium">
          {t('movies.ratingDialog.reviewOptional')}
        </label>
        <textarea
          id="review"
          rows={3}
          placeholder={t('movies.ratingDialog.reviewPlaceholder')}
          aria-invalid={!!errors.review}
          className="flex w-full rounded-md border border-input bg-popover px-3 py-2 text-base shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
          {...register('review')}
        />
        {errors.review && <p className="text-xs text-destructive">{errors.review.message}</p>}
      </div>

      <div className="flex gap-3">
        <Button type="button" variant="ghost" size="lg" onClick={onCancel} disabled={pending}>
          {cancelLabel}
        </Button>
        <Button type="submit" variant="velvet" size="lg" className="flex-1" disabled={pending}>
          {pending && (
            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-1" />
          )}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
