import { useI18n } from '@src/i18n/use-i18n'

interface WatchSessionEpisodeLabelProps {
  seriesTitle?: string | null
  seasonNumber?: number | null
  episodeNumber?: number | null
}

/** Where an episode belongs. Renders nothing for movies. */
export function WatchSessionEpisodeLabel({
  seriesTitle,
  seasonNumber,
  episodeNumber,
}: WatchSessionEpisodeLabelProps) {
  const { t } = useI18n()

  if (!seriesTitle || seasonNumber == null || episodeNumber == null) return null

  return (
    <p className="break-words text-muted-foreground">
      {t('tv.episode.label', { series: seriesTitle, season: seasonNumber, episode: episodeNumber })}
    </p>
  )
}
