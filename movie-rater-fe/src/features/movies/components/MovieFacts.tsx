import { useI18n } from '@src/i18n/use-i18n'
import type { MovieDetailsResponse } from '@src/types/movie'
import { MovieCast } from './MovieCast'
import { PopcornRating } from './PopcornRating'

export function MovieFacts({ movie }: { movie: MovieDetailsResponse }) {
  const { t, formatNumber, formatCurrency, formatRuntime } = useI18n()

  const summary = [
    movie.releaseDate?.slice(0, 4),
    movie.runtime ? formatRuntime(movie.runtime) : null,
    ...movie.genres.map((genre) => genre.name),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <>
      <div className="grid gap-x-14 gap-y-8 md:grid-cols-[2fr_1fr]">
        <div className="space-y-2.5">
          {summary && <p className="text-base text-muted-foreground">{summary}</p>}
          {movie.overview && (
            <p className="max-w-prose text-lg leading-relaxed text-pretty break-words">
              {movie.overview}
            </p>
          )}
        </div>

        <div className="space-y-4 text-base">
          {movie.voteCount > 0 && (
            <div>
              <div className="flex items-center gap-3">
                <PopcornRating value={movie.voteAverage} className="w-52" />
                <strong className="text-lg text-gold tabular-nums">
                  {formatNumber(movie.voteAverage, {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })}
                </strong>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {t('movies.details.votes', {
                  count: movie.voteCount,
                  votes: formatNumber(movie.voteCount),
                })}
              </p>
            </div>
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            {movie.budget > 0 && (
              <>
                <dt className="text-muted-foreground">{t('movies.details.budget')}</dt>
                <dd>{formatCurrency(movie.budget)}</dd>
              </>
            )}
            {movie.revenue > 0 && (
              <>
                <dt className="text-muted-foreground">{t('movies.details.revenue')}</dt>
                <dd>{formatCurrency(movie.revenue)}</dd>
              </>
            )}
          </dl>
        </div>
      </div>

      {movie.cast.length > 0 && <MovieCast cast={movie.cast.slice(0, 10)} />}
    </>
  )
}
