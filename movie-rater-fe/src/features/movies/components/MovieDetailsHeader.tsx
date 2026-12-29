import { DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import type { MovieDetailsResponse } from '@src/types/movie'
import { heroTitleSize } from '../hero-title'
import { HeroBackdrop } from './HeroBackdrop'
import { MovieDetailsActions } from './MovieDetailsActions'

export function MovieDetailsHeader({ movie }: { movie: MovieDetailsResponse }) {
  return (
    <header className="relative flex min-h-96 flex-col justify-end md:min-h-[29rem]">
      <HeroBackdrop src={movie.backdropUrl} />
      <div className="relative space-y-6 px-6 pt-20 pb-5 md:px-12">
        <div className="space-y-3">
          <DialogTitle
            className={cn(
              'max-w-3xl font-black tracking-[-0.045em] text-balance break-words',
              heroTitleSize(movie.title),
              'md:max-w-4xl md:text-[clamp(2.5rem,7vw,5.5rem)]',
            )}
          >
            {movie.title}
          </DialogTitle>
          {movie.tagline && <p className="text-lg text-foreground/85">{movie.tagline}</p>}
        </div>
        <MovieDetailsActions movie={movie} />
      </div>
    </header>
  )
}
