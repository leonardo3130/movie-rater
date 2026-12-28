import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useI18n } from '@src/i18n/use-i18n'
import { MoviePoster } from './MoviePoster'

interface MediaCardProps {
  href: string
  title: string
  posterUrl: string | null
  voteAverage: number
  /** Second line, e.g. the year */
  subtitle?: ReactNode
  /** Always visible action buttons, under the title */
  actions?: ReactNode
}

/** Poster card for any movie, series or episode. It fills the width of its container. */
export function MediaCard({
  href,
  title,
  posterUrl,
  voteAverage,
  subtitle,
  actions,
}: MediaCardProps) {
  const { formatNumber } = useI18n()

  return (
    <article className="group w-full min-w-0">
      <Link
        to={href}
        className="block rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div className="overflow-hidden rounded-lg">
          <MoviePoster
            src={posterUrl}
            alt=""
            className="transition-transform duration-300 motion-safe:group-hover:scale-104"
          />
        </div>
        <div className="mt-2.5 flex items-start justify-between gap-2 text-[0.9375rem] leading-snug font-semibold">
          <span className="line-clamp-2 min-w-0 break-words transition-colors group-hover:text-gold">
            {title}
          </span>
          {voteAverage > 0 && (
            <span className="shrink-0 text-gold tabular-nums">
              {formatNumber(voteAverage, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
          )}
        </div>
        {subtitle && <div className="mt-0.5 text-sm text-muted-foreground">{subtitle}</div>}
      </Link>
      {actions && <div className="-ml-2.5 flex">{actions}</div>}
    </article>
  )
}
