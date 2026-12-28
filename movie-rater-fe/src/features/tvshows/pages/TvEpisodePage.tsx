import { useState } from 'react'
import { useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { useI18n } from '@src/i18n/use-i18n'
import { useUserMovieStore } from '@src/stores/user-movie-store'
import { BackLink } from '../../layout/components/BackLink'
import { AverageRating } from '../../movies/components/AverageRating'
import { WatchAndRateDialogs } from '../../movies/components/WatchAndRateDialogs'
import { WatchSessionEpisodeLabel } from '../../movies/components/WatchSessionEpisodeLabel'
import { HeroToggles } from '../../user-movie/components/HeroToggles'
import { TvHero } from '../components/TvHero'
import { TvPageNotFound, TvPageSkeleton } from '../components/TvPageStatus'
import { useTvEpisode } from '../hooks/use-tv'

export function TvEpisodePage() {
  const { tmdbId, seasonNumber, episodeNumber } = useParams<{
    tmdbId: string
    seasonNumber: string
    episodeNumber: string
  }>()
  const { t, formatDate, formatRuntime } = useI18n()
  const { data: episode, isError } = useTvEpisode(
    tmdbId ? Number(tmdbId) : null,
    seasonNumber ? Number(seasonNumber) : null,
    episodeNumber ? Number(episodeNumber) : null,
  )
  const favoriteIds = useUserMovieStore((s) => s.favoriteIds)
  const watchlistIds = useUserMovieStore((s) => s.watchlistIds)
  const [watchOpen, setWatchOpen] = useState(false)

  if (isError) return <TvPageNotFound message={t('tv.episode.notFound')} />
  if (!episode) return <TvPageSkeleton />

  const summary = [
    episode.airDate &&
      formatDate(new Date(episode.airDate), { year: 'numeric', month: 'long', day: 'numeric' }),
    episode.runtime && formatRuntime(episode.runtime),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div>
      <TvHero
        title={episode.name}
        backdropUrl={episode.stillUrl}
        navigation={
          <>
            <BackLink to={`/tv/${episode.seriesTmdbId}`}>
              {episode.seriesTitle ?? t('tv.episode.seriesFallback')}
            </BackLink>
            <BackLink to={`/tv/${episode.seriesTmdbId}/season/${episode.seasonNumber}`}>
              {episode.seasonNumber === 0
                ? t('tv.episode.specials')
                : t('tv.episode.season', { number: episode.seasonNumber })}
            </BackLink>
          </>
        }
        subtitle={
          <WatchSessionEpisodeLabel
            seriesTitle={episode.seriesTitle}
            seasonNumber={episode.seasonNumber}
            episodeNumber={episode.episodeNumber}
          />
        }
        actions={
          <>
            <Button size="lg" onClick={() => setWatchOpen(true)}>
              {t('movies.details.markAsWatched')}
            </Button>
            <HeroToggles
              movieId={episode.id}
              isFavorite={episode.isFavorite || favoriteIds.has(episode.id)}
              isInWatchlist={episode.isInWatchlist || watchlistIds.has(episode.id)}
            />
          </>
        }
      />

      <div className="grid gap-x-14 gap-y-8 px-6 pt-4 pb-24 md:grid-cols-[2fr_1fr]">
        <div className="space-y-2.5">
          {summary && <p className="text-base text-muted-foreground">{summary}</p>}
          {episode.overview && (
            <p className="max-w-prose text-lg leading-relaxed text-pretty break-words">
              {episode.overview}
            </p>
          )}
        </div>
        <AverageRating value={episode.voteAverage} />
      </div>

      <WatchAndRateDialogs
        open={watchOpen}
        onOpenChange={setWatchOpen}
        mediaId={episode.id}
        title={episode.name}
        posterUrl={episode.stillUrl}
      />
    </div>
  )
}
