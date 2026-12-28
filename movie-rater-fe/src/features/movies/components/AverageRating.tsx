import { useI18n } from '@src/i18n/use-i18n'
import { PopcornRating } from './PopcornRating'

interface AverageRatingProps {
  value: number
  /** Left out where the API does not say how many people voted */
  voteCount?: number
}

/** TMDB's average. Renders nothing for titles nobody has rated yet. */
export function AverageRating({ value, voteCount }: AverageRatingProps) {
  const { t, formatNumber } = useI18n()

  if (value === 0) return null

  return (
    <div>
      <div className="flex items-center gap-3">
        <PopcornRating value={value} className="w-52" />
        <strong aria-hidden="true" className="text-lg text-gold tabular-nums">
          {formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
        </strong>
      </div>
      {!!voteCount && (
        <p className="mt-1 text-sm text-muted-foreground">
          {t('movies.details.votes', { count: voteCount, votes: formatNumber(voteCount) })}
        </p>
      )}
    </div>
  )
}
