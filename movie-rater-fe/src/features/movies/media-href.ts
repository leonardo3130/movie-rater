import type { MediaType } from '@src/types/watch-session'

interface MediaReference {
  mediaType: MediaType
  tmdbId: number
  seriesTmdbId?: number | null
  seasonNumber?: number | null
  episodeNumber?: number | null
}

/** Page of any movie, series, season or episode. */
export function mediaHref(item: MediaReference): string {
  switch (item.mediaType) {
    case 'TvSeries':
      return `/tv/${item.tmdbId}`
    case 'TvSeason':
      return item.seriesTmdbId != null && item.seasonNumber != null
        ? `/tv/${item.seriesTmdbId}/season/${item.seasonNumber}`
        : '/tv'
    case 'TvEpisode':
      return item.seriesTmdbId != null && item.seasonNumber != null && item.episodeNumber != null
        ? `/tv/${item.seriesTmdbId}/season/${item.seasonNumber}/episode/${item.episodeNumber}`
        : '/tv'
    default:
      return `/movies/${item.tmdbId}`
  }
}
