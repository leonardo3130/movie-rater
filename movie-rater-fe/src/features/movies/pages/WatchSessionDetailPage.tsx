import { useState } from 'react'
import { useParams } from 'react-router'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthStore } from '@src/stores/auth-store'
import { useI18n } from '@src/i18n/use-i18n'
import { BackLink } from '../../layout/components/BackLink'
import { PageHeader } from '../../layout/components/PageHeader'
import { PageMessage } from '../../layout/components/PageMessage'
import { MemberRating } from '../../ratings/components/MemberRating'
import { EditWatchSessionDialog } from '../components/EditWatchSessionDialog'
import { MoviePoster } from '../components/MoviePoster'
import { RateMovieDialog } from '../components/RateMovieDialog'
import { WatchSessionEpisodeLabel } from '../components/WatchSessionEpisodeLabel'
import { useWatchSession } from '../hooks/use-watch-session'

export function WatchSessionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const user = useAuthStore((s) => s.user)
  const { t, formatDate, formatNumber } = useI18n()
  const { data: session, isError } = useWatchSession(id)
  const [rateDialogOpen, setRateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const backLink = <BackLink to="/watch-history">{t('movies.watchSession.backToHistory')}</BackLink>

  if (isError) {
    return (
      <div className="px-6 pt-8 pb-24">
        {backLink}
        <PageMessage title={t('movies.watchSession.notFound')} />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="grid gap-10 px-6 pt-20 pb-24 md:grid-cols-[18rem_1fr]">
        <Skeleton className="aspect-[2/3] w-40 md:w-full" />
        <div className="space-y-4">
          <Skeleton className="h-14 w-80 max-w-full" />
          <Skeleton className="h-5 w-64 max-w-full" />
          <Skeleton className="h-40" />
        </div>
      </div>
    )
  }

  const isCreator = session.createdByUserId === user?.id
  const myRating = session.ratings.find((r) => r.userId === user?.id)
  const average =
    session.ratings.reduce((sum, r) => sum + r.ratingValue, 0) / session.ratings.length

  return (
    <div className="space-y-8 px-6 pt-8 pb-24">
      {backLink}

      <div className="grid gap-x-12 gap-y-8 md:grid-cols-[18rem_1fr] lg:grid-cols-[22rem_1fr]">
        <MoviePoster src={session.posterUrl} alt="" className="w-40 self-start md:w-full" />

        <div className="min-w-0 space-y-12">
          <div className="space-y-5">
            <PageHeader
              title={session.title}
              subtitle={
                <>
                  <WatchSessionEpisodeLabel
                    seriesTitle={session.seriesTitle}
                    seasonNumber={session.seasonNumber}
                    episodeNumber={session.episodeNumber}
                  />
                  <p className="first-letter:uppercase">
                    {formatDate(new Date(session.watchedAt), {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  {session.location && <p className="break-words">{session.location}</p>}
                  <p>
                    {isCreator
                      ? t('movies.watchSession.addedByYou')
                      : t('movies.watchSession.addedBy', { username: session.createdByUsername })}
                  </p>
                </>
              }
            />
            {session.notes && (
              <p className="max-w-prose text-lg leading-relaxed break-words whitespace-pre-line">
                {session.notes}
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              {!myRating && (
                <Button size="lg" onClick={() => setRateDialogOpen(true)}>
                  {t('movies.watchSession.rateThis')}
                </Button>
              )}
              {isCreator && (
                <Button size="lg" variant="glass" onClick={() => setEditDialogOpen(true)}>
                  <Pencil className="size-5" />
                  {t('common.edit')}
                </Button>
              )}
            </div>
          </div>

          <section>
            <div className="flex items-baseline gap-4">
              <h2 className="text-2xl font-bold tracking-tight">
                {t('movies.watchSession.ratings')}
              </h2>
              {session.ratings.length > 0 && (
                <span
                  title={t('ratings.average')}
                  className="text-5xl leading-none font-extrabold tracking-tight text-gold tabular-nums"
                >
                  {formatNumber(average, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
                </span>
              )}
            </div>
            {session.ratings.length === 0 ? (
              <p className="mt-3 text-base text-muted-foreground">
                {t('movies.watchSession.noRatingsYet')}
              </p>
            ) : (
              <ul className="mt-6 grid gap-x-12 gap-y-8 lg:grid-cols-2">
                {session.ratings.map((rating) => (
                  <li key={rating.id}>
                    <MemberRating
                      rating={rating}
                      name={rating.username}
                      actions={
                        rating.id === myRating?.id && (
                          <Button size="sm" variant="ghost" onClick={() => setRateDialogOpen(true)}>
                            <Pencil className="size-4" />
                            {t('movies.watchSession.editRating')}
                          </Button>
                        )
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <RateMovieDialog
        open={rateDialogOpen}
        onOpenChange={setRateDialogOpen}
        watchSessionId={session.id}
        title={session.title}
        existingRating={myRating ?? null}
      />
      <EditWatchSessionDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        session={session}
      />
    </div>
  )
}
