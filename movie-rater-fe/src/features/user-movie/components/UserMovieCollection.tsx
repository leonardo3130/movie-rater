import { Link } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@src/i18n/use-i18n'
import { PageHeader } from '../../layout/components/PageHeader'
import { PageMessage } from '../../layout/components/PageMessage'
import { Pagination } from '../../layout/components/Pagination'
import type { useFavorites } from '../hooks/use-favorites'
import { UserMovieCard } from './UserMovieCard'

interface UserMovieCollectionProps {
  kind: 'favorites' | 'watchlist'
  query: ReturnType<typeof useFavorites>
  page: number
  onPageChange: (page: number) => void
}

/** The favorites and watchlist pages, which only differ in what they list. */
export function UserMovieCollection({ kind, query, page, onPageChange }: UserMovieCollectionProps) {
  const { t } = useI18n()
  const { data, isError, isFetching, refetch } = query

  return (
    <div className="space-y-12 px-6 pt-10 pb-24">
      <PageHeader
        title={t(`userMovie.${kind}.heading`)}
        subtitle={data && t(`userMovie.${kind}.count`, { count: data.totalResults })}
      />

      {isError ? (
        <PageMessage
          title={t(`userMovie.${kind}.failedToLoad`)}
          action={<Button onClick={() => refetch()}>{t('common.retry')}</Button>}
        />
      ) : data && data.results.length === 0 && page === 1 ? (
        <PageMessage
          title={t(`userMovie.${kind}.emptyTitle`)}
          description={t(`userMovie.${kind}.emptyDescription`)}
          action={
            <Link to="/movies" className={buttonVariants()}>
              {t(`userMovie.${kind}.browseMovies`)}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] sm:gap-x-5">
          {data
            ? data.results.map((item) => (
                <UserMovieCard
                  key={item.id}
                  item={item}
                  isFavorite={kind === 'favorites' || item.isFavorite}
                  isInWatchlist={kind === 'watchlist' || item.isInWatchlist}
                />
              ))
            : Array.from({ length: 12 }, (_, i) => <Skeleton key={i} className="aspect-[2/3]" />)}
        </div>
      )}

      {data && (
        <Pagination
          page={page}
          totalPages={data.totalPages}
          disabled={isFetching}
          onChange={(next) => {
            onPageChange(next)
            window.scrollTo({ top: 0 })
          }}
        />
      )}
    </div>
  )
}
