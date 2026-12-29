import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '../../layout/components/PageHeader'
import { PageMessage } from '../../layout/components/PageMessage'
import { Pagination } from '../../layout/components/Pagination'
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
    <div className="space-y-12 px-6 pt-10 pb-24">
      <PageHeader
        title={t('ratings.heading')}
        subtitle={data && t('ratings.count', { count: data.totalCount })}
      >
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
      </PageHeader>

      {isError ? (
        <PageMessage
          title={t('ratings.loadFailed')}
          action={<Button onClick={() => refetch()}>{t('common.retry')}</Button>}
        />
      ) : isLoading || !data ? (
        <div className="grid gap-14 xl:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-78" />
          ))}
        </div>
      ) : data.totalCount === 0 ? (
        <PageMessage
          title={isFiltered ? t('ratings.noMatches') : t('ratings.emptyTitle')}
          description={isFiltered ? undefined : t('ratings.emptyDescription')}
        />
      ) : (
        <div className="grid gap-x-14 gap-y-14 xl:grid-cols-2">
          {data.items.map((item) => (
            <RatedItemCard
              key={item.watchSessionId ?? `${item.mediaId}-${item.groupId ?? ''}`}
              item={item}
              currentUserId={user?.id}
            />
          ))}
        </div>
      )}

      {!isError && (
        <Pagination
          page={page}
          totalPages={totalPages}
          disabled={isFetching}
          onChange={(next) => {
            setPage(next)
            window.scrollTo({ top: 0 })
          }}
        />
      )}
    </div>
  )
}
