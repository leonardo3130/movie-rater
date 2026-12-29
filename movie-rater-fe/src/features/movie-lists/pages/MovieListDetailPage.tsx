import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Pencil, Trash2, X } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { MovieListItemDto } from '@src/types/movie-list'
import { useI18n } from '@src/i18n/use-i18n'
import { useGroups } from '../../groups/hooks/use-groups'
import { BackLink } from '../../layout/components/BackLink'
import { PageHeader } from '../../layout/components/PageHeader'
import { PageMessage } from '../../layout/components/PageMessage'
import { CardAction } from '../../movies/components/CardAction'
import { MediaCard } from '../../movies/components/MediaCard'
import { DeleteListDialog } from '../components/DeleteListDialog'
import { EditListDialog } from '../components/ListFormDialog'
import { RemoveMovieDialog } from '../components/RemoveMovieDialog'
import { useMovieList } from '../hooks/use-movie-list'

const gridClassName =
  'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))] sm:gap-x-5'

export function MovieListDetailPage() {
  const { listId } = useParams<{ listId: string }>()
  const navigate = useNavigate()
  const groups = useGroups()
  const { t } = useI18n()

  const { data: list, isLoading, isError, refetch } = useMovieList(listId)

  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [removingMovie, setRemovingMovie] = useState<MovieListItemDto | null>(null)

  const userGroupIds = new Set((groups.data ?? []).map((g) => g.id))
  const canEdit = list
    ? list.isOwner || (list.canGroupEdit && list.groupIds.some((id) => userGroupIds.has(id)))
    : false

  const backLink = <BackLink to="/lists">{t('lists.backToLists')}</BackLink>

  if (isLoading) {
    return (
      <div className="space-y-12 px-6 pt-8 pb-24">
        <Skeleton className="h-14 w-80 max-w-full" />
        <div className={gridClassName}>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="aspect-[2/3]" />
          ))}
        </div>
      </div>
    )
  }

  if (isError || !list) {
    return (
      <div className="px-6 pt-8 pb-24">
        {backLink}
        <PageMessage
          title={t('lists.notFound')}
          description={t('lists.notFoundDescription')}
          action={<Button onClick={() => refetch()}>{t('common.tryAgain')}</Button>}
        />
      </div>
    )
  }

  return (
    <div className="space-y-12 px-6 pt-8 pb-24">
      <div className="space-y-8">
        {backLink}
        <PageHeader
          title={list.name}
          subtitle={
            <>
              <p>
                {t('lists.movieCount', { count: list.movies.length })},{' '}
                {(list.isPrivate ? t('lists.private') : t('lists.shared')).toLowerCase()}
              </p>
              {list.description && (
                <p className="mt-1 break-words text-foreground">{list.description}</p>
              )}
            </>
          }
        >
          {canEdit && (
            <Button variant="glass" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" />
              {t('common.edit')}
            </Button>
          )}
          {list.isOwner && (
            <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="size-4" />
              {t('common.delete')}
            </Button>
          )}
        </PageHeader>
      </div>

      {list.movies.length === 0 ? (
        <PageMessage
          title={t('lists.empty')}
          description={t('lists.emptyDescription')}
          action={
            <Link to="/movies" className={buttonVariants()}>
              {t('lists.browseMovies')}
            </Link>
          }
        />
      ) : (
        <div className={gridClassName}>
          {list.movies.map((movie) => (
            <MediaCard
              key={movie.id}
              href={`/movies/${movie.tmdbId}`}
              title={movie.title}
              posterUrl={movie.posterUrl}
              voteAverage={movie.voteAverage}
              subtitle={movie.releaseDate?.slice(0, 4)}
              actions={
                canEdit && (
                  <CardAction
                    icon={X}
                    label={t('lists.removeFromListAria', { title: movie.title })}
                    onClick={() => setRemovingMovie(movie)}
                  />
                )
              }
            />
          ))}
        </div>
      )}

      <EditListDialog open={editOpen} onOpenChange={(open) => { if (!open) setEditOpen(false) }} list={list} />
      <DeleteListDialog
        open={deleteOpen}
        onOpenChange={(open) => { if (!open) setDeleteOpen(false) }}
        list={list}
        onSuccess={() => navigate('/lists')}
      />
      <RemoveMovieDialog
        open={!!removingMovie}
        onOpenChange={(open) => { if (!open) setRemovingMovie(null) }}
        listId={list.id}
        movie={removingMovie}
      />
    </div>
  )
}
