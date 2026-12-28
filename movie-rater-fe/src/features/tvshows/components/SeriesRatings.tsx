import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { RatingDialog } from '../../movies/components/RatingDialog'
import { FilterSelect } from '../../ratings/components/FilterSelect'
import { MemberRating } from '../../ratings/components/MemberRating'
import { useGroups } from '../../groups/hooks/use-groups'
import {
  useDeleteSeriesRating,
  useSeriesRatings,
  useUpsertSeriesRating,
} from '../hooks/use-series-ratings'
import { useI18n } from '@src/i18n/use-i18n'

// Stands for "no group" in the select, whose values must be strings
const PERSONAL = 'personal'

interface SeriesRatingsProps {
  seriesTmdbId: number
  title: string
}

export function SeriesRatings({ seriesTmdbId, title }: SeriesRatingsProps) {
  const { t, formatNumber } = useI18n()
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
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <div className="flex items-baseline gap-4">
            <h2 className="text-2xl font-bold tracking-tight">{t('tv.ratings.heading')}</h2>
            {current && (
              <span
                title={t('ratings.average')}
                className="text-5xl leading-none font-extrabold tracking-tight text-gold tabular-nums"
              >
                {formatNumber(current.averageRating, {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })}
              </span>
            )}
          </div>
          {ready && (
            <p className="mt-1 text-base text-muted-foreground">
              {groupId === null ? t('tv.ratings.personalHint') : t('tv.ratings.groupHint')}
            </p>
          )}
        </div>
        {ready && (
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <FilterSelect
              label={t('common.group')}
              value={scope}
              options={options}
              onChange={setSelected}
            />
            <Button
              className="shrink-0"
              onClick={() => {
                // Pin the group, so a refetch cannot switch it while rating
                setSelected(scope)
                setDialogOpen(true)
              }}
            >
              {myRating ? t('tv.ratings.edit') : t('tv.ratings.rate')}
            </Button>
          </div>
        )}
      </div>

      {(isLoading || groups.isLoading) && <Skeleton className="h-20" />}

      {isError && (
        <div className="flex flex-wrap items-center gap-3 text-base text-muted-foreground">
          {t('tv.ratings.loadFailed')}
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t('common.tryAgain')}
          </Button>
        </div>
      )}

      {ready && !current && (
        <p className="text-base text-muted-foreground">{t('tv.ratings.empty')}</p>
      )}

      {ready && current && (
        <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
          {current.ratings.map((rating) => (
            <li key={rating.id}>
              <MemberRating
                rating={rating}
                name={rating.username}
                actions={
                  rating.id === myRating?.id && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={t('tv.ratings.remove')}
                      title={t('tv.ratings.remove')}
                      disabled={deleteRating.isPending}
                      onClick={() => {
                        setSelected(scope)
                        deleteRating.mutate(groupId)
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )
                }
              />
            </li>
          ))}
        </ul>
      )}

      <RatingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        heading={myRating ? t('movies.ratingDialog.editTitle') : t('tv.ratings.rate')}
        description={
          myRating ? t('movies.ratingDialog.editDescription') : t('tv.ratings.rateDescription')
        }
        title={title}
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
