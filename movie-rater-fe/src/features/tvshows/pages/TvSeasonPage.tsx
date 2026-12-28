import { useParams } from 'react-router'
import { useI18n } from '@src/i18n/use-i18n'
import { BackLink } from '../../layout/components/BackLink'
import { PageHeader } from '../../layout/components/PageHeader'
import { AverageRating } from '../../movies/components/AverageRating'
import { MoviePoster } from '../../movies/components/MoviePoster'
import { EpisodeRow } from '../components/EpisodeRow'
import { TvPageNotFound, TvPageSkeleton } from '../components/TvPageStatus'
import { useTvSeason } from '../hooks/use-tv'

export function TvSeasonPage() {
  const { tmdbId, seasonNumber } = useParams<{ tmdbId: string; seasonNumber: string }>()
  const { t, formatDate } = useI18n()
  const { data: season, isError } = useTvSeason(
    tmdbId ? Number(tmdbId) : null,
    seasonNumber ? Number(seasonNumber) : null,
  )

  if (isError) return <TvPageNotFound message={t('tv.season.notFound')} />
  if (!season) return <TvPageSkeleton />

  const summary = [
    t('tv.season.episodesCount', { count: season.episodes.length }),
    season.airDate &&
      formatDate(new Date(season.airDate), { year: 'numeric', month: 'long', day: 'numeric' }),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div className="space-y-8 px-6 pt-8 pb-24">
      <BackLink to={`/tv/${season.seriesTmdbId}`}>{t('tv.season.backToSeries')}</BackLink>

      <div className="grid gap-x-12 gap-y-8 md:grid-cols-[16rem_1fr]">
        <MoviePoster src={season.posterUrl} alt="" className="w-40 self-start md:w-full" />
        <div className="min-w-0 space-y-5">
          <PageHeader title={season.name} subtitle={summary} />
          <AverageRating value={season.voteAverage} voteCount={season.voteCount} />
          {season.overview && (
            <p className="max-w-prose text-lg leading-relaxed text-pretty break-words">
              {season.overview}
            </p>
          )}
        </div>
      </div>

      <section className="space-y-6 pt-6">
        <h2 className="text-2xl font-bold tracking-tight">{t('tv.season.episodesHeading')}</h2>
        <ol className="space-y-8">
          {season.episodes.map((episode) => (
            <li key={episode.tmdbId}>
              <EpisodeRow
                episode={episode}
                href={`/tv/${season.seriesTmdbId}/season/${season.seasonNumber}/episode/${episode.episodeNumber}`}
              />
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
