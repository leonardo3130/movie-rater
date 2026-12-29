import { useI18n } from '@src/i18n/use-i18n'
import { useMovieRecommendations } from '../hooks/use-movie-recommendations'
import { MovieCard } from './MovieCard'

export function MovieRecommendations({ movieId }: { movieId: number }) {
  const { t } = useI18n()
  const { data } = useMovieRecommendations(movieId)

  if (!data?.results.length) return null

  return (
    <section className="space-y-4">
      <h3 className="text-2xl font-bold tracking-tight">{t('movies.details.recommendations')}</h3>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
        {data.results.slice(0, 10).map((movie) => (
          <div key={movie.tmdbId} className="w-40 shrink-0 md:w-44">
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </section>
  )
}
