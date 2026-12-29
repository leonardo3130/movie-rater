import { Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import type { WatchSessionListItemDto } from '@src/types/watch-session'
import { useI18n } from '@src/i18n/use-i18n'
import { Ticket } from '../../layout/components/Ticket'
import { MoviePoster } from './MoviePoster'
import { WatchSessionEpisodeLabel } from './WatchSessionEpisodeLabel'

interface WatchSessionTicketProps {
  session: WatchSessionListItemDto
  isMine: boolean
  onDelete: () => void
}

/** One evening in the watch history, as the ticket kept from it. */
export function WatchSessionTicket({ session, isMine, onDelete }: WatchSessionTicketProps) {
  const { t, formatDate } = useI18n()
  const date = new Date(session.watchedAt)
  const isThisYear = date.getFullYear() === new Date().getFullYear()

  return (
    <article className="group relative">
      <Ticket
        className="transition-colors group-hover:bg-secondary"
        stub={
          <time dateTime={session.watchedAt} className="text-sm sm:text-base">
            <span className="block text-4xl leading-none font-extrabold tracking-tight text-gold tabular-nums sm:text-6xl">
              {formatDate(date, { day: 'numeric' })}
            </span>
            <span className="mt-1 block">{formatDate(date, { month: 'long' })}</span>
            {!isThisYear && (
              <span className="block text-muted-foreground">
                {formatDate(date, { year: 'numeric' })}
              </span>
            )}
          </time>
        }
      >
        <div className="flex items-start gap-3 py-4 pr-4 pl-5 text-base sm:items-center sm:gap-7 sm:px-7">
          <MoviePoster src={session.posterUrl} alt="" className="w-16 shrink-0 max-[22rem]:hidden sm:w-26" />
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-7 gap-y-3">
            <div className="min-w-0 flex-[1_1_12rem]">
              <h2 className="text-xl leading-tight font-bold tracking-tight break-words sm:text-3xl">
                <Link
                  to={`/watch-history/${session.id}`}
                  className="outline-none transition-colors group-hover:text-gold after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
                >
                  {session.title}
                </Link>
              </h2>
              <div className="mt-1.5">
                <WatchSessionEpisodeLabel
                  seriesTitle={session.seriesTitle}
                  seasonNumber={session.seasonNumber}
                  episodeNumber={session.episodeNumber}
                />
                {session.location && (
                  <p className="break-words text-muted-foreground">{session.location}</p>
                )}
              </div>
              {session.notes && (
                <p className="mt-2 line-clamp-2 break-words">{session.notes}</p>
              )}
            </div>
            <div className="flex w-full items-center justify-between gap-1 sm:w-52">
              <p className="min-w-0 break-words text-muted-foreground">
                <strong className="block text-foreground">
                  {t('movies.watchSession.ratingCount', { count: session.ratingCount })}
                </strong>
                {isMine
                  ? t('movies.watchSession.addedByYou')
                  : t('movies.watchSession.addedBy', { username: session.createdByUsername })}
              </p>
              {isMine && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={t('movies.watchSession.deleteAria', { title: session.title })}
                  // Above the link that covers the whole ticket
                  className="relative z-10 -mr-2 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={onDelete}
                >
                  <Trash2 className="size-5" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </Ticket>
    </article>
  )
}
