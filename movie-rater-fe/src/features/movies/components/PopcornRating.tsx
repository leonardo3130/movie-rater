import { useI18n } from '@src/i18n/use-i18n'
import { cn } from '@/lib/utils'
import { PopcornKernel } from './PopcornKernel'
import { RATING_VALUES } from '../rating-scale'

interface PopcornRatingProps {
  value: number
  className?: string
}

/** Read-only rating out of ten, rounded to whole pieces of popcorn. */
export function PopcornRating({ value, className }: PopcornRatingProps) {
  const { t, formatNumber } = useI18n()
  const rounded = Math.round(value)

  return (
    <div
      role="img"
      aria-label={t('movies.popcorn.outOfTen', {
        value: formatNumber(value, { maximumFractionDigits: 1 }),
      })}
      className={cn('grid w-44 grid-cols-10', className)}
    >
      {RATING_VALUES.map((point) => (
        <span key={point} className="aspect-square">
          <PopcornKernel popped={point <= rounded} />
        </span>
      ))}
    </div>
  )
}
