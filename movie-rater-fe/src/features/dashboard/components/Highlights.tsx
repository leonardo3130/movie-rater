import { Link } from 'react-router'
import type { DashboardResponseDto } from '@src/types/dashboard'
import { useI18n } from '@src/i18n/use-i18n'
import { MoviePoster } from '../../movies/components/MoviePoster'
import { mediaHref } from '../../movies/media-href'
import { DashboardSection } from './DashboardSection'

/** The group's records, as posters. Records that do not exist yet are left out. */
export function Highlights({ data }: { data: DashboardResponseDto }) {
  const { t, formatNumber } = useI18n()
  const formatAverage = (value: number) =>
    formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  const { highestRatedMovie, biggestDisagreement, highestRatedSeries, lowestRatedMovie } = data

  const highlights = [
    highestRatedMovie && {
      label: t('dashboard.highlights.highestRated'),
      text: `${highestRatedMovie.title}, ${formatAverage(highestRatedMovie.averageRating)}`,
      posterUrl: highestRatedMovie.posterUrl,
      href: mediaHref(highestRatedMovie),
    },
    // Everybody agreeing is not a disagreement
    biggestDisagreement &&
      biggestDisagreement.highestRating > biggestDisagreement.lowestRating && {
        label: t('dashboard.highlights.biggestDisagreement'),
        text: t('dashboard.highlights.ratingRange', {
          title: biggestDisagreement.title,
          lowest: formatNumber(biggestDisagreement.lowestRating),
          highest: formatNumber(biggestDisagreement.highestRating),
        }),
        posterUrl: biggestDisagreement.posterUrl,
        href: mediaHref(biggestDisagreement),
      },
    highestRatedSeries && {
      label: t('dashboard.highlights.highestRatedSeries'),
      text: `${highestRatedSeries.title}, ${formatAverage(highestRatedSeries.averageRating)}`,
      posterUrl: highestRatedSeries.posterUrl,
      href: `/tv/${highestRatedSeries.tmdbId}`,
    },
    lowestRatedMovie && {
      label: t('dashboard.highlights.lowestRated'),
      text: `${lowestRatedMovie.title}, ${formatAverage(lowestRatedMovie.averageRating)}`,
      posterUrl: lowestRatedMovie.posterUrl,
      href: mediaHref(lowestRatedMovie),
    },
  ].filter((highlight) => !!highlight)

  if (highlights.length === 0) return null

  return (
    <DashboardSection title={t('dashboard.movieHighlights')}>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-5">
        {highlights.map(({ label, text, posterUrl, href }) => (
          <li key={label} className="min-w-0">
            <Link
              to={href}
              className="group block rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <div className="overflow-hidden rounded-lg">
                <MoviePoster
                  src={posterUrl}
                  alt=""
                  className="transition-transform duration-300 motion-safe:group-hover:scale-104"
                />
              </div>
              <h3 className="mt-3.5 text-lg leading-snug font-bold transition-colors group-hover:text-gold">
                {label}
              </h3>
              <p className="mt-0.5 text-base break-words text-muted-foreground">{text}</p>
            </Link>
          </li>
        ))}
      </ul>
    </DashboardSection>
  )
}
