import { useState } from 'react'
import { Link } from 'react-router'
import { Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useI18n } from '@src/i18n/use-i18n'
import { useUserMovieStore } from '@src/stores/user-movie-store'
import type { MovieSummaryDto } from '@src/types/movie'
import { useToggleWatchlist } from '../../user-movie/hooks/use-toggle-watchlist'
import { heroTitleSize } from '../hero-title'
import { HeroBackdrop } from './HeroBackdrop'
import { WatchAndRateDialogs } from './WatchAndRateDialogs'

/** Full-width opening of the movies page. Without a movie yet, it only holds the space. */
export function MovieHero({ movie }: { movie: MovieSummaryDto | undefined }) {
  return (
    // Slides under the top bar and past the page's maximum width.
    <header className="relative left-1/2 -mt-16 flex min-h-[34rem] w-screen -translate-x-1/2 flex-col justify-end md:min-h-[42.5rem]">
      <HeroBackdrop src={movie?.backdropUrl ?? null} />
      {movie && <HeroContent movie={movie} />}
    </header>
  )
}

function HeroContent({ movie }: { movie: MovieSummaryDto }) {
  const { t } = useI18n()
  const movieId = String(movie.tmdbId)
  const toggleWatchlist = useToggleWatchlist()
  const watchlistIds = useUserMovieStore((s) => s.watchlistIds)
  const isInWatchlist = movie.isInWatchlist || watchlistIds.has(movieId)
  const [watchOpen, setWatchOpen] = useState(false)

  return (
    <div className="relative mx-auto w-full max-w-[90rem] space-y-5 px-6 pt-28 pb-14">
      <h1
        className={cn(
          'max-w-5xl font-black tracking-[-0.045em] text-balance break-words',
          heroTitleSize(movie.title),
        )}
      >
        <Link
          to={`/movies/${movie.tmdbId}`}
          className="rounded-lg outline-none hover:text-gold focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {movie.title}
        </Link>
      </h1>
      {movie.overview && (
        <p className="line-clamp-3 max-w-[34rem] text-lg leading-normal text-pretty">
          {movie.overview}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button size="lg" onClick={() => setWatchOpen(true)}>
          {t('movies.card.markAsWatched')}
        </Button>
        <Button
          size="lg"
          variant="glass"
          aria-pressed={isInWatchlist}
          onClick={() => toggleWatchlist.mutate({ movieId, value: !isInWatchlist })}
        >
          <Bookmark className="size-5" fill={isInWatchlist ? 'currentColor' : 'none'} />
          {t('nav.watchlist')}
        </Button>
      </div>
      <WatchAndRateDialogs
        open={watchOpen}
        onOpenChange={setWatchOpen}
        mediaId={movie.id}
        title={movie.title}
        posterUrl={movie.posterUrl}
      />
    </div>
  )
}
