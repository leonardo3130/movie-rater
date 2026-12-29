import { useNavigate, useParams } from 'react-router'
import { XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@src/i18n/use-i18n'
import { useMovieDetails } from '../hooks/use-movie-details'
import { MovieDetailsHeader } from './MovieDetailsHeader'
import { MovieFacts } from './MovieFacts'
import { MovieRecommendations } from './MovieRecommendations'

export function MovieDetailsDialog() {
  const { tmdbId } = useParams<{ tmdbId: string }>()
  const navigate = useNavigate()
  const { t } = useI18n()
  const movieId = tmdbId && !isNaN(Number(tmdbId)) ? Number(tmdbId) : null
  const { data: movie, isError, refetch } = useMovieDetails(movieId)

  return (
    <Dialog
      open={movieId !== null}
      onOpenChange={(open) => {
        if (!open) navigate('/movies')
      }}
    >
      <DialogContent
        className="block overflow-hidden bg-background p-0 sm:max-w-5xl"
        showCloseButton={false}
      >
        {/* Keyed by movie, so opening a recommendation starts again from the top */}
        <div key={movieId} className="max-h-[88dvh] overflow-y-auto overscroll-contain">
          {movie ? (
            <>
              <MovieDetailsHeader movie={movie} />
              <div className="space-y-10 px-6 pt-4 pb-10 md:px-12">
                <MovieFacts movie={movie} />
                <MovieRecommendations movieId={movie.tmdbId} />
              </div>
            </>
          ) : isError ? (
            <div className="flex min-h-80 flex-col items-center justify-center gap-5 p-6 text-center">
              <DialogTitle>{t('movies.details.failedToLoad')}</DialogTitle>
              <Button onClick={() => refetch()}>{t('common.retry')}</Button>
            </div>
          ) : (
            <div className="space-y-4 p-6 md:p-12">
              <DialogTitle className="sr-only">{t('common.loading')}</DialogTitle>
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-12 w-80 max-w-full" />
              <Skeleton className="h-5 w-full" />
              <Skeleton className="h-5 w-3/4" />
            </div>
          )}
        </div>
        <DialogClose
          render={<Button variant="glass" size="icon" className="absolute top-4 right-4" />}
        >
          <XIcon className="size-5" />
          <span className="sr-only">{t('common.close')}</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}
