import { useI18n } from '@src/i18n/use-i18n'
import { CinemaScene } from '../../layout/components/CinemaScene'

const MAX_VIEWERS = 8

interface CinemaHeroProps {
  /** Shown on the screen; the screen stays blank while it is unknown */
  moviesWatched: number | undefined
  /** One person sitting in the theater per group member */
  viewers: number
}

/** Opening of the dashboard: the group in a theater, with its movie count on the screen. */
export function CinemaHero({ moviesWatched, viewers }: CinemaHeroProps) {
  const { t, formatNumber } = useI18n()
  const caption =
    moviesWatched === undefined ? '' : t('dashboard.moviesTogether', { count: moviesWatched })

  return (
    // Slides under the top bar and past the page's maximum width.
    <header className="relative left-1/2 -mt-16 aspect-[1440/680] max-h-[50rem] min-h-[30rem] w-screen -translate-x-1/2">
      <h1 className="sr-only">
        {moviesWatched === undefined
          ? t('nav.dashboard')
          : `${formatNumber(moviesWatched)} ${caption}`}
      </h1>
      <CinemaScene seated={Math.min(viewers, MAX_VIEWERS)}>
        {moviesWatched !== undefined && (
          <g fill="#1a0f0a" textAnchor="middle" className="tracking-tight">
            <text x="720" y="308" fontSize="210" fontWeight="800" className="tabular-nums">
              {formatNumber(moviesWatched)}
            </text>
            <text x="720" y="366" fontSize="30" fontWeight="700">
              {caption}
            </text>
          </g>
        )}
      </CinemaScene>
      <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-b from-transparent to-background" />
    </header>
  )
}
