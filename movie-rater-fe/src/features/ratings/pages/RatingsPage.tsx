import { useState } from 'react'
import { Loader2, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FilterSelect } from '../components/FilterSelect'
import { RatedItemCard } from '../components/RatedItemCard'
import { useRatedItems } from '../hooks/use-rated-items'
import { useGroups } from '../../groups/hooks/use-groups'
import { useAuthStore } from '../../../stores/auth-store'
import type { RatedItemSort, RatedMediaType } from '@src/types/rating'
import { useI18n } from '@src/i18n/use-i18n'

const ALL = 'all'
const PAGE_SIZE = 20

export function RatingsPage() {
  const { t } = useI18n()
  const user = useAuthStore((s) => s.user)
  const groups = useGroups()
  const [mediaType, setMediaType] = useState<RatedMediaType | typeof ALL>(ALL)
  const [groupId, setGroupId] = useState<string>(ALL)
  const [sort, setSort] = useState<RatedItemSort>('Recent')
  const [page, setPage] = useState(1)

  const { data, isLoading, isError, isFetching, refetch } = useRatedItems({
    mediaType: mediaType === ALL ? undefined : mediaType,
    groupId: groupId === ALL ? undefined : groupId,
    sort,
    page,
    pageSize: PAGE_SIZE,
  })

  // Every filter change starts again from the first page
  const withPageReset =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value)
      setPage(1)
    }

  const isFiltered = mediaType !== ALL || groupId !== ALL
  const totalPages = data ? Math.ceil(data.totalCount / data.pageSize) : 1

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <Star className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{t('ratings.heading')}</h1>
          <p className="text-sm text-muted-foreground">
            {t('ratings.count', { count: data?.totalCount ?? 0 })}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <FilterSelect
          label={t('ratings.filters.type')}
          value={mediaType}
          onChange={withPageReset(setMediaType)}
          options={[
            { value: ALL, label: t('ratings.filters.allTypes') },
            { value: 'Movie', label: t('ratings.filters.movies') },
            { value: 'TvEpisode', label: t('ratings.filters.episodes') },
            { value: 'TvSeries', label: t('ratings.filters.series') },
          ]}
        />
        <FilterSelect
          label={t('common.group')}
          value={groupId}
          onChange={withPageReset(setGroupId)}
          options={[
            { value: ALL, label: t('common.allGroups') },
            ...(groups.data ?? []).map((g) => ({ value: g.id, label: g.name })),
          ]}
        />
        <FilterSelect
          label={t('ratings.filters.sort')}
          value={sort}
          onChange={withPageReset(setSort)}
          options={[
            { value: 'Recent', label: t('ratings.filters.recent') },
            { value: 'Highest', label: t('ratings.filters.highest') },
            { value: 'Lowest', label: t('ratings.filters.lowest') },
          ]}
        />
      </div>

      {isLoading && (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="size-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {isError && (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
          <p className="text-muted-foreground">{t('ratings.loadFailed')}</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            {t('common.tryAgain')}
          </Button>
        </div>
      )}

      {!isError && data?.totalCount === 0 && (
        <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-center">
          <Star className="size-16 text-muted-foreground/30" />
          <h2 className="text-xl font-semibold">
            {isFiltered ? t('ratings.noMatches') : t('ratings.emptyTitle')}
          </h2>
          {!isFiltered && (
            <p className="max-w-sm text-sm text-muted-foreground">
              {t('ratings.emptyDescription')}
            </p>
          )}
        </div>
      )}

      {!isError && data && data.items.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-2">
          {data.items.map((item) => (
            <RatedItemCard
              key={item.watchSessionId ?? `${item.mediaId}-${item.groupId ?? ''}`}
              item={item}
              currentUserId={user?.id}
            />
          ))}
        </div>
      )}

      {!isError && (totalPages > 1 || page > 1) && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1 || isFetching}
            onClick={() => setPage((p) => p - 1)}
          >
            {t('common.previous')}
          </Button>
          <span className="text-sm text-muted-foreground tabular-nums">
            {page} / {Math.max(totalPages, 1)}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages || isFetching}
            onClick={() => setPage((p) => p + 1)}
          >
            {t('common.next')}
          </Button>
        </div>
      )}
    </div>
  )
}
