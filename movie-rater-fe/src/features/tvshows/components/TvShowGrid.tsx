import { motion } from 'framer-motion'
import { Skeleton } from '@/components/ui/skeleton'
import { PageMessage } from '../../layout/components/PageMessage'
import { Pagination } from '../../layout/components/Pagination'
import { TvShowCard } from './TvShowCard'
import type { TvShowSummaryDto } from '@src/types/tv'
import { useTvStore } from '../stores/tv-store'
import { useI18n } from '@src/i18n/use-i18n'

interface TvShowGridProps {
  shows: TvShowSummaryDto[] | undefined
  isLoading: boolean
  totalPages?: number
  emptyMessage?: string
}

export function TvShowGrid({ shows, isLoading, totalPages, emptyMessage }: TvShowGridProps) {
  const page = useTvStore((s) => s.page)
  const setPage = useTvStore((s) => s.setPage)
  const { t } = useI18n()

  if (!isLoading && (!shows || shows.length === 0)) {
    return <PageMessage title={emptyMessage ?? t('tv.grid.noResults')} />
  }

  return (
    <div className="space-y-6">
      <motion.div
        layout
        className="grid gap-x-4 gap-y-6 grid-cols-[repeat(auto-fill,minmax(10rem,1fr))]"
      >
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-[2/3] w-full rounded-lg" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))
          : shows?.map((show) => (
              <TvShowCard key={show.tmdbId} show={show} />
            ))}
      </motion.div>

      {totalPages && <Pagination page={page} totalPages={totalPages} onChange={setPage} />}
    </div>
  )
}
