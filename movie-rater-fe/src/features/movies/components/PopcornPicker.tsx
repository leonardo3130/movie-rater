import { useId } from 'react'
import { useI18n } from '@src/i18n/use-i18n'
import { PopcornKernel } from './PopcornKernel'
import { pointFill, RATING_VALUES } from '../rating-scale'

interface PopcornPickerProps {
  value: number
  onChange: (value: number) => void
}

/**
 * Ten pieces of popcorn: the left side of each picks the half point, the right side the
 * whole one. They are radio buttons, so the arrow keys move by half a point.
 */
export function PopcornPicker({ value, onChange }: PopcornPickerProps) {
  const { t, formatNumber } = useI18n()
  const name = useId()

  return (
    <fieldset className="grid grid-cols-5 gap-1">
      <legend className="sr-only">{t('movies.ratingDialog.yourRatingLabel')}</legend>
      {RATING_VALUES.map((point) => (
        <div
          key={point}
          className="relative flex h-13 items-center justify-center rounded-lg transition-colors hover:bg-foreground/10 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
        >
          <span className="size-11">
            <PopcornKernel fill={pointFill(point, value)} />
          </span>
          <span className="absolute inset-0 flex">
            {/* Ratings start from 1, so the first piece has no half */}
            {(point === 1 ? [1] : [point - 0.5, point]).map((option) => (
              <label key={option} className="relative flex-1 cursor-pointer">
                <input
                  type="radio"
                  name={name}
                  value={option}
                  checked={option === value}
                  onChange={() => onChange(option)}
                  aria-label={t('movies.popcorn.outOfTen', { value: formatNumber(option) })}
                  className="absolute inset-0 cursor-pointer appearance-none outline-none"
                />
              </label>
            ))}
          </span>
        </div>
      ))}
    </fieldset>
  )
}
