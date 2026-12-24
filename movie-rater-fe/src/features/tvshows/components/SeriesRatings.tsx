import { useState } from 'react'
import { motion } from 'framer-motion'
import { Pencil, Star, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { RatingDialog } from '../../movies/components/RatingDialog'
import { Stars } from '../../movies/components/Stars'
import { FilterSelect } from '../../ratings/components/FilterSelect'
import { useGroups } from '../../groups/hooks/use-groups'
import {
  useDeleteSeriesRating,
  useSeriesRatings,
  useUpsertSeriesRating,
} from '../hooks/use-series-ratings'
import type { RatingResponseDto } from '@src/types/rating'
import { useI18n } from '@src/i18n/use-i18n'

// Stands for "no group" in the select, whose values must be strings
const PERSONAL = 'personal'

interface SeriesRatingsProps {
  seriesTmdbId: number
  title: string
  posterUrl: string | null
}

export function SeriesRatings({ seriesTmdbId, title, posterUrl }: SeriesRatingsProps) {
  const { t } = useI18n()
  const { data, isLoading, isError, refetch } = useSeriesRatings(seriesTmdbId)
  const groups = useGroups()
  const upsertRating = useUpsertSeriesRating(seriesTmdbId)
  const deleteRating = useDeleteSeriesRating(seriesTmdbId)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selected, setSelected] = useState<string | null>(null)

  const rated = data?.groups ?? []
  const names = new Map((groups.data ?? []).map((g) => [g.id, g.name]))
  // A group the user has left can still hold their own rating
  rated.forEach((g) => g.groupId && names.set(g.groupId, g.groupName ?? ''))

  const ratingCount = (value: string) =>
    rated.find((g) => (g.groupId ?? PERSONAL) === value)?.ratings.length ?? 0
  const options = [
    ...[...names].map(([value, label]) => ({ value, label })),
    { value: PERSONAL, label: t('tv.ratings.personal') },
  ].map(({ value, label }) => ({
    value,
    label: ratingCount(value) > 0 ? `${label} (${ratingCount(value)})` : label,
  }))

  // Until the user picks one, show the most recently rated group, or their first group
  const fallback = rated.length > 0 ? (rated[0].groupId ?? PERSONAL) : options[0].value
  const scope = options.some((o) => o.value === selected) ? selected! : fallback
  const groupId = scope === PERSONAL ? null : scope

  const current = rated.find((g) => g.groupId === groupId)
  const myRating = current?.myRating ?? null
  const ready = !!data && !groups.isLoading

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-heading text-lg font-medium tracking-tight flex items-center gap-2">
          <Star className="size-4 text-muted-foreground" />
          {t('tv.ratings.heading')}
        </h2>
        {current && (
          <Badge variant="secondary">
            {t('tv.ratings.average', { value: current.averageRating.toFixed(1) })}
          </Badge>
        )}
        {ready && (
          <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
            <FilterSelect
              label={t('common.group')}
              value={scope}
              options={options}
              onChange={setSelected}
            />
            <Button
              size="sm"
              className="shrink-0"
              onClick={() => {
                // Pin the group, so a refetch cannot switch it while rating
                setSelected(scope)
                setDialogOpen(true)
              }}
            >
              {myRating ? <Pencil className="size-4" /> : <Star className="size-4" />}
              {myRating ? t('tv.ratings.edit') : t('tv.ratings.rate')}
            </Button>
          </div>
        )}
      </div>

      {ready && (
        <p className="text-xs text-muted-foreground">
          {groupId === null ? t('tv.ratings.personalHint') : t('tv.ratings.groupHint')}
        </p>
      )}

      {(isLoading || groups.isLoading) && <Skeleton className="h-20 w-full rounded-lg" />}

      {isError && (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          {t('tv.ratings.loadFailed')}
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t('common.tryAgain')}
          </Button>
        </div>
      )}

      {ready && !current && (
        <p className="text-sm text-muted-foreground">{t('tv.ratings.empty')}</p>
      )}

      {ready && current?.ratings.map((rating) => (
        <SeriesRatingCard
          key={rating.id}
          rating={rating}
          isMine={rating.id === myRating?.id}
          removing={deleteRating.isPending}
          onRemove={() => {
            setSelected(scope)
            deleteRating.mutate(groupId)
          }}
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
          upsertRating.mutate(
            { groupId, ...values },
            { onSuccess: () => setDialogOpen(false) },
          )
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
