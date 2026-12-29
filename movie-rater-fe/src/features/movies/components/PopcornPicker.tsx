import { useI18n } from '@src/i18n/use-i18n'
import { PopcornKernel } from './PopcornKernel'
import { RATING_VALUES } from '../rating-scale'

interface PopcornPickerProps {
  value: number
  onChange: (value: number) => void
}

export function PopcornPicker({ value, onChange }: PopcornPickerProps) {
  const { t } = useI18n()

  return (
    <div
      role="group"
      aria-label={t('movies.ratingDialog.yourRatingLabel')}
      className="grid grid-cols-5 gap-1"
    >
      {RATING_VALUES.map((point) => (
        <button
          key={point}
          type="button"
          aria-label={t('movies.popcorn.outOfTen', { value: point })}
          aria-pressed={point === value}
          onClick={() => onChange(point)}
          className="flex h-13 cursor-pointer items-center justify-center rounded-lg transition-colors outline-none hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="size-11">
            <PopcornKernel popped={point <= value} />
          </span>
        </button>
      ))}
    </div>
  )
}
