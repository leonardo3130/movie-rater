import { useId } from 'react'
import { useI18n } from '@src/i18n/use-i18n'

const BACK_ROW = Array.from({ length: 13 }, (_, i) => -40 + i * 120)
const FRONT_ROW = Array.from({ length: 10 }, (_, i) => i * 150)
const HEAD_HEIGHTS = [500, 508, 498, 506]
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
  const id = useId().replace(/\W/g, '')
  const seated = Math.min(viewers, MAX_VIEWERS)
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
      <svg
        viewBox="0 0 1440 680"
        preserveAspectRatio="xMidYMin slice"
        className="block size-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`wall-${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#160d0c" />
            <stop offset="1" stopColor="#050303" />
          </linearGradient>
          <linearGradient id={`screen-${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#f7e9cf" />
            <stop offset="1" stopColor="#d9b983" />
          </linearGradient>
          <radialGradient id={`glow-${id}`}>
            <stop offset="0" stopColor="#f2c98a" stopOpacity="0.55" />
            <stop offset="0.4" stopColor="#f2c98a" stopOpacity="0.21" />
            <stop offset="0.7" stopColor="#f2c98a" stopOpacity="0.06" />
            <stop offset="1" stopColor="#f2c98a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`beam-${id}`} x1="0" x2="0" y1="1" y2="0">
            <stop offset="0" stopColor="#f6ddb0" stopOpacity="0.02" />
            <stop offset="1" stopColor="#f6ddb0" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        <rect width="1440" height="680" fill={`url(#wall-${id})`} />
        <ellipse cx="720" cy="250" rx="900" ry="420" fill={`url(#glow-${id})`} />
        <path
          d="M0 0H150C170 200 150 420 120 560H0ZM1440 0H1290C1270 200 1290 420 1320 560H1440Z"
          fill="#4a0b10"
        />
        <path
          d="M34 0V560M74 0C80 200 76 420 66 560M116 0C128 200 120 420 100 560M1406 0V560M1366 0C1360 200 1364 420 1374 560M1324 0C1312 200 1320 420 1340 560"
          stroke="#25060a"
          strokeWidth="10"
          fill="none"
        />
        <path d="M250 92H1190V452H250Z" fill={`url(#screen-${id})`} />
        <path d="M250 452H1190L1440 680H0Z" fill={`url(#beam-${id})`} />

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

        {BACK_ROW.map((x) => (
          <rect key={x} x={x} y="520" width="114" height="190" rx="16" fill="#2a0a0d" />
        ))}
        {Array.from({ length: seated }, (_, i) => (
          <g
            key={i}
            transform={`translate(${720 + (i - (seated - 1) / 2) * 115} ${HEAD_HEIGHTS[i % HEAD_HEIGHTS.length]}) scale(0.72)`}
            fill="#050303"
          >
            <path d="M-30 0C-34 -46 34 -46 30 0C28 26 14 38 0 38C-14 38 -28 26 -30 0Z" />
            <path d="M-74 110C-70 54 -34 42 0 42S70 54 74 110Z" />
          </g>
        ))}
        {FRONT_ROW.map((x) => (
          <rect key={x} x={x} y="566" width="144" height="150" rx="16" fill="#14060a" />
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-b from-transparent to-background" />
    </header>
  )
}
