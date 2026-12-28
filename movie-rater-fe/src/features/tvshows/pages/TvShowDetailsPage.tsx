import { useParams } from 'react-router'
import type { MessageKey } from '@src/i18n'
import { useI18n } from '@src/i18n/use-i18n'
import { useUserMovieStore } from '@src/stores/user-movie-store'
import type { TvSeasonSummaryDto } from '@src/types/tv'
import { BackLink } from '../../layout/components/BackLink'
import { AverageRating } from '../../movies/components/AverageRating'
import { MediaCard } from '../../movies/components/MediaCard'
import { HeroToggles } from '../../user-movie/components/HeroToggles'
import { SeriesRatings } from '../components/SeriesRatings'
import { TvHero } from '../components/TvHero'
import { TvPageNotFound, TvPageSkeleton } from '../components/TvPageStatus'
import { useTvShowDetails } from '../hooks/use-tv'

/** TMDB always sends the status in English. */
const STATUS_LABELS: Record<string, MessageKey> = {
  'Returning Series': 'tv.details.status.returning',
  Ended: 'tv.details.status.ended',
  Canceled: 'tv.details.status.canceled',
  'In Production': 'tv.details.status.inProduction',
  Planned: 'tv.details.status.planned',
  Pilot: 'tv.details.status.pilot',
}

export function TvShowDetailsPage() {
  const { tmdbId } = useParams<{ tmdbId: string }>()
  const { data: show, isError } = useTvShowDetails(tmdbId ? Number(tmdbId) : null)
  const { t, formatDate } = useI18n()
  const favoriteIds = useUserMovieStore((s) => s.favoriteIds)
  const watchlistIds = useUserMovieStore((s) => s.watchlistIds)

  if (isError) return <TvPageNotFound message={t('tv.details.notFound')} />
  if (!show) return <TvPageSkeleton />

  const statusLabel = show.status && STATUS_LABELS[show.status]
  const summary = [
    show.firstAirDate?.slice(0, 4),
    statusLabel ? t(statusLabel) : show.status,
    t('tv.details.seasonsCount', { count: show.numberOfSeasons }),
    t('tv.details.episodesCount', { count: show.numberOfEpisodes }),
    ...show.genres.map((genre) => genre.name),
  ]
    .filter(Boolean)
    .join(', ')
  const longDate = (date: string) =>
    formatDate(new Date(date), { year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <div>
      <TvHero
        title={show.name}
        backdropUrl={show.backdropUrl}
        navigation={<BackLink to="/tv">{t('tv.details.backToTv')}</BackLink>}
        actions={
          <HeroToggles
            movieId={show.id}
            isFavorite={show.isFavorite || favoriteIds.has(show.id)}
            isInWatchlist={show.isInWatchlist || watchlistIds.has(show.id)}
          />
        }
      />

      <div className="space-y-16 px-6 pt-4 pb-24">
        <div className="grid gap-x-14 gap-y-8 md:grid-cols-[2fr_1fr]">
          <div className="space-y-2.5">
            <p className="text-base text-muted-foreground">{summary}</p>
            {show.overview && (
              <p className="max-w-prose text-lg leading-relaxed text-pretty break-words">
                {show.overview}
              </p>
            )}
          </div>
          <div className="space-y-4 text-base">
            <AverageRating value={show.voteAverage} voteCount={show.voteCount} />
            {show.watchedCount > 0 && (
              <p>{t('tv.details.watchedCount', { count: show.watchedCount })}</p>
            )}
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              {show.firstAirDate && (
                <>
                  <dt className="text-muted-foreground">{t('tv.details.firstAirDate')}</dt>
                  <dd>{longDate(show.firstAirDate)}</dd>
                </>
              )}
              {show.lastAirDate && (
                <>
                  <dt className="text-muted-foreground">{t('tv.details.lastAirDate')}</dt>
                  <dd>{longDate(show.lastAirDate)}</dd>
                </>
              )}
            </dl>
          </div>
        </div>

        {show.seasons.length > 0 && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold tracking-tight">{t('tv.details.seasons')}</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-x-4 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">
              {show.seasons.map((season) => (
                <SeasonCard key={season.seasonNumber} season={season} seriesTmdbId={show.tmdbId} />
              ))}
            </div>
          </section>
        )}

        <SeriesRatings seriesTmdbId={show.tmdbId} title={show.name} />
      </div>
    </div>
  )
}

function SeasonCard({
  season,
  seriesTmdbId,
}: {
  season: TvSeasonSummaryDto
  seriesTmdbId: number
}) {
  const { t } = useI18n()

  return (
    <MediaCard
      href={`/tv/${seriesTmdbId}/season/${season.seasonNumber}`}
      title={
        season.seasonNumber === 0
          ? t('tv.details.specials')
          : t('tv.details.seasonNumber', { number: season.seasonNumber })
      }
      posterUrl={season.posterUrl}
      voteAverage={0}
      subtitle={[
        t('tv.details.episodesCount', { count: season.episodeCount }),
        season.airDate?.slice(0, 4),
      ]
        .filter(Boolean)
        .join(', ')}
    />
  )
}
