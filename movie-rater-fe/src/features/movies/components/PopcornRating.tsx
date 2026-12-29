import { useI18n } from '@src/i18n/use-i18n'
import { cn } from '@/lib/utils'
import { PopcornKernel } from './PopcornKernel'
import { pointFill, RATING_VALUES } from '../rating-scale'

interface PopcornRatingProps {
  value: number
  className?: string
}

/** Read-only rating out of ten, rounded to half pieces of popcorn. */
export function PopcornRating({ value, className }: PopcornRatingProps) {
  const { t, formatNumber } = useI18n()
  const rounded = Math.round(value * 2) / 2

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
          <PopcornKernel fill={pointFill(point, rounded)} />
        </span>
      ))}
    </div>
  )
}
