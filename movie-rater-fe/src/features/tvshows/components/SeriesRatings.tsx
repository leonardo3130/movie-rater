import { useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil, Star, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { RatingDialog } from '../../movies/components/RatingDialog'
import { Stars } from '../../movies/components/Stars'
import {
  useDeleteSeriesRating,
  useSeriesRatings,
  useUpsertSeriesRating,
} from '../hooks/use-series-ratings'
import type { RatingResponseDto } from '@src/types/rating'
import { useI18n } from '@src/i18n/use-i18n'

interface SeriesRatingsProps {
  seriesTmdbId: number
  title: string
  posterUrl: string | null
}

export function SeriesRatings({ seriesTmdbId, title, posterUrl }: SeriesRatingsProps) {
  const { t } = useI18n()
  const { data, isLoading, isError, refetch } = useSeriesRatings(seriesTmdbId)
  const upsertRating = useUpsertSeriesRating(seriesTmdbId)
  const deleteRating = useDeleteSeriesRating(seriesTmdbId)
  const [dialogOpen, setDialogOpen] = useState(false)

  const myRating = data?.myRating ?? null

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-heading text-lg font-medium tracking-tight flex items-center gap-2">
          <Star className="size-4 text-muted-foreground" />
          {t('tv.ratings.heading')}
        </h2>
        {data?.averageRating != null && (
          <Badge variant="secondary">
            {t('tv.ratings.average', { value: data.averageRating.toFixed(1) })}
          </Badge>
        )}
        {data && (
          <Button size="sm" className="ml-auto" onClick={() => setDialogOpen(true)}>
            {myRating ? <Pencil className="size-4" /> : <Star className="size-4" />}
            {myRating ? t('tv.ratings.edit') : t('tv.ratings.rate')}
          </Button>
        )}
      </div>

      {isLoading && <Skeleton className="h-20 w-full rounded-lg" />}

      {isError && (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          {t('tv.ratings.loadFailed')}
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t('common.tryAgain')}
          </Button>
        </div>
      )}

      {data?.ratings.length === 0 && (
        <p className="text-sm text-muted-foreground">{t('tv.ratings.empty')}</p>
      )}

      {data?.ratings.map((rating) => (
        <SeriesRatingCard
          key={rating.id}
          rating={rating}
          isMine={rating.id === myRating?.id}
          removing={deleteRating.isPending}
          onRemove={() => deleteRating.mutate()}
        />
      ))}

      <RatingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        heading={myRating ? t('movies.ratingDialog.editTitle') : t('tv.ratings.rate')}
        description={
          myRating ? t('movies.ratingDialog.editDescription') : t('tv.ratings.rateDescription')
        }
        title={title}
        posterUrl={posterUrl}
        initialValue={myRating}
        cancelLabel={t('common.cancel')}
        submitLabel={
          myRating ? t('movies.ratingDialog.update') : t('movies.ratingDialog.submit')
        }
        pending={upsertRating.isPending}
        onSubmit={(values) =>
          upsertRating.mutate(values, { onSuccess: () => setDialogOpen(false) })
        }
      />
    </section>
  )
}

function SeriesRatingCard({
  rating,
  isMine,
  removing,
  onRemove,
}: {
  rating: RatingResponseDto
  isMine: boolean
  removing: boolean
  onRemove: () => void
}) {
  const { t } = useI18n()

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-4 rounded-lg border border-border/50 bg-card space-y-2"
    >
      <div className="flex items-center gap-2">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
          {rating.username.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{rating.username}</p>
          {isMine && <p className="text-[10px] text-muted-foreground">{t('common.you')}</p>}
        </div>
        <Badge variant="secondary" className="ml-auto flex items-center gap-1">
          <Star className="size-3 fill-yellow-500 text-yellow-500" />
          {rating.ratingValue}/10
        </Badge>
        {isMine && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t('tv.ratings.remove')}
            title={t('tv.ratings.remove')}
            disabled={removing}
            onClick={onRemove}
          >
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>

      <div className="ml-10">
        <Stars value={rating.ratingValue} size="sm" readonly />
        {rating.review && (
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed break-words whitespace-pre-line">
            {rating.review}
          </p>
        )}
      </div>
    </motion.div>
  )
}
