import { useState } from 'react'
import { Link } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { DashboardResponseDto } from '@src/types/dashboard'
import { useI18n } from '@src/i18n/use-i18n'
import { useGroupsStore } from '@src/stores/groups-store'
import { CreateGroupDialog } from '../../groups/components/CreateGroupDialog'
import { useGroups } from '../../groups/hooks/use-groups'
import { CinemaHero } from '../components/CinemaHero'
import { PageMessage } from '../../layout/components/PageMessage'
import { FavoriteGenres } from '../components/FavoriteGenres'
import { GroupBar } from '../components/GroupBar'
import { Highlights } from '../components/Highlights'
import { MostWatchedGenres } from '../components/MostWatchedGenres'
import { StatsStrip } from '../components/StatsStrip'
import { StreakTickets } from '../components/StreakTickets'
import { useDashboard } from '../hooks/use-dashboard'

export function DashboardPage() {
  const { t } = useI18n()
  const [creating, setCreating] = useState(false)
  const selectedId = useGroupsStore((s) => s.currentGroup)
  const setSelectedId = useGroupsStore((s) => s.setCurrentGroup)
  const groups = useGroups()
  // Opens on the last group used, or on the first one, so there is something to see right away
  const group = groups.data?.find((g) => g.id === selectedId) ?? groups.data?.[0]
  const dashboard = useDashboard(group?.id ?? null)
  const failed = groups.isError ? groups : dashboard.isError ? dashboard : null

  return (
    <div>
      <CinemaHero moviesWatched={dashboard.data?.moviesWatched} viewers={group?.users.length ?? 0} />
      <div className="space-y-16 px-6 pt-2 pb-20">
        {groups.data && group && (
          <GroupBar groups={groups.data} selected={group} onSelect={setSelectedId} />
        )}

        {failed ? (
          <PageMessage
            title={t('dashboard.failedToLoad')}
            action={<Button onClick={() => failed.refetch()}>{t('common.retry')}</Button>}
          />
        ) : groups.data && !group ? (
          <PageMessage
            title={t('dashboard.noGroups')}
            description={t('dashboard.noGroupsDescription')}
            action={
              <Button onClick={() => setCreating(true)}>{t('dashboard.createGroup')}</Button>
            }
          />
        ) : dashboard.data ? (
          <DashboardContent data={dashboard.data} />
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="aspect-[2/3]" />
            ))}
          </div>
        )}
      </div>
      <CreateGroupDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}

function DashboardContent({ data }: { data: DashboardResponseDto }) {
  const { t } = useI18n()

  if (data.moviesWatched === 0) {
    return (
      <PageMessage
        title={t('dashboard.noMoviesYet')}
        description={t('dashboard.firstMovieDescription')}
        action={
          <Link to="/movies" className={buttonVariants()}>
            {t('dashboard.browseMovies')}
          </Link>
        }
      />
    )
  }

  return (
    <>
      <Highlights data={data} />
      <StatsStrip data={data} />
      <div className="grid gap-x-20 gap-y-16 lg:grid-cols-[6fr_5fr]">
        <MostWatchedGenres genres={data.mostWatchedGenres} />
        <FavoriteGenres genres={data.favoriteGenres} />
      </div>
      <StreakTickets current={data.currentStreak} longest={data.longestStreak} />
    </>
  )
}
