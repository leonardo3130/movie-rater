import { Link } from 'react-router'
import type { TvEpisodeSummaryDto } from '@src/types/tv'
import { useI18n } from '@src/i18n/use-i18n'

interface EpisodeRowProps {
  episode: TvEpisodeSummaryDto
  href: string
}

export function EpisodeRow({ episode, href }: EpisodeRowProps) {
  const { formatDate, formatNumber, formatRuntime } = useI18n()
  const facts = [
    episode.airDate &&
      formatDate(new Date(episode.airDate), { year: 'numeric', month: 'long', day: 'numeric' }),
    episode.runtime && formatRuntime(episode.runtime),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <Link
      to={href}
      className="group flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="w-8 shrink-0 text-center text-3xl font-extrabold text-muted-foreground tabular-nums sm:w-12 sm:text-4xl">
        {episode.episodeNumber}
      </span>
      <div className="aspect-video w-36 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-56">
        {episode.stillUrl && (
          <img
            src={episode.stillUrl}
            alt=""
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-104"
          />
        )}
      </div>
      <div className="min-w-0 flex-[1_1_16rem] text-base">
        <div className="flex items-start justify-between gap-4">
          <h3 className="min-w-0 text-xl leading-tight font-bold break-words transition-colors group-hover:text-gold">
            {episode.name}
          </h3>
          {episode.voteAverage > 0 && (
            <span className="shrink-0 text-xl leading-tight font-bold text-gold tabular-nums">
              {formatNumber(episode.voteAverage, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
          )}
        </div>
        {facts && <p className="mt-1 text-muted-foreground">{facts}</p>}
        {episode.overview && (
          <p className="mt-1.5 line-clamp-2 max-w-prose text-foreground/85">{episode.overview}</p>
        )}
      </div>
    </Link>
  )
}
