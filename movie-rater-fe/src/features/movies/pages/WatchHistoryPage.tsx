import { useState } from 'react'
import { Link } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthStore } from '@src/stores/auth-store'
import { useI18n } from '@src/i18n/use-i18n'
import { useGroups } from '../../groups/hooks/use-groups'
import { PageHeader } from '../../layout/components/PageHeader'
import { PageMessage } from '../../layout/components/PageMessage'
import { Pagination } from '../../layout/components/Pagination'
import { FilterSelect } from '../../ratings/components/FilterSelect'
import { DeleteWatchSessionDialog } from '../components/DeleteWatchSessionDialog'
import { WatchSessionTicket } from '../components/WatchSessionTicket'
import { useWatchSessions } from '../hooks/use-watch-sessions'

// Stands for "every group" in the select, whose values must be strings
const ALL = 'all'

export function WatchHistoryPage() {
  const user = useAuthStore((s) => s.user)
  const { t } = useI18n()
  const [page, setPage] = useState(1)
  const [groupId, setGroupId] = useState(ALL)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const groups = useGroups()
  const { data, isError, isFetching, refetch } = useWatchSessions({
    page,
    pageSize: 20,
    groupId: groupId === ALL ? null : groupId,
  })

  return (
    <div className="space-y-12 px-6 pt-10 pb-24">
      <PageHeader
        title={t('movies.watchSession.heading')}
        subtitle={data && t('movies.watchSession.count', { count: data.totalCount })}
      >
        <FilterSelect
          label={t('common.group')}
          value={groupId}
          onChange={(value) => {
            setGroupId(value)
            setPage(1)
          }}
          options={[
            { value: ALL, label: t('common.allGroups') },
            ...(groups.data ?? []).map((g) => ({ value: g.id, label: g.name })),
          ]}
        />
      </PageHeader>

      {isError ? (
        <PageMessage
          title={t('movies.watchSession.failedToLoad')}
          action={<Button onClick={() => refetch()}>{t('common.retry')}</Button>}
        />
      ) : !data ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-47" />
          ))}
        </div>
      ) : data.totalCount === 0 ? (
        <PageMessage
          title={t('movies.watchSession.emptyTitle')}
          description={t('movies.watchSession.emptyDescription')}
          action={
            <Link to="/movies" className={buttonVariants()}>
              {t('movies.watchSession.browseMovies')}
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {data.items.map((session) => (
            <WatchSessionTicket
              key={session.id}
              session={session}
              isMine={session.createdByUserId === user?.id}
              onDelete={() => setDeleteTarget(session.id)}
            />
          ))}
        </div>
      )}

      {data && (
        <Pagination
          page={page}
          totalPages={Math.ceil(data.totalCount / data.pageSize)}
          disabled={isFetching}
          onChange={(next) => {
            setPage(next)
            window.scrollTo({ top: 0 })
          }}
        />
      )}

      <DeleteWatchSessionDialog sessionId={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </div>
  )
}
