import { Bookmark, Heart } from 'lucide-react'
import { useI18n } from '@src/i18n/use-i18n'
import { CardAction } from '../../movies/components/CardAction'
import { useToggleFavorite } from '../hooks/use-toggle-favorite'
import { useToggleWatchlist } from '../hooks/use-toggle-watchlist'

interface UserMovieToggleProps {
  movieId: string
  isFavorite: boolean
  isInWatchlist: boolean
}

/** Favorite and watchlist actions of a media card. */
export function UserMovieToggle({ movieId, isFavorite, isInWatchlist }: UserMovieToggleProps) {
  const toggleFavorite = useToggleFavorite()
  const toggleWatchlist = useToggleWatchlist()
  const { t } = useI18n()

  return (
    <>
      <CardAction
        icon={Heart}
        label={isFavorite ? t('tv.card.removeFromFavorites') : t('tv.card.addToFavorites')}
        active={isFavorite}
        activeClassName="text-destructive hover:text-destructive"
        onClick={() => toggleFavorite.mutate({ movieId, value: !isFavorite })}
      />
      <CardAction
        icon={Bookmark}
        label={isInWatchlist ? t('tv.card.removeFromWatchlist') : t('tv.card.addToWatchlist')}
        active={isInWatchlist}
        activeClassName="text-gold hover:text-gold"
        onClick={() => toggleWatchlist.mutate({ movieId, value: !isInWatchlist })}
      />
    </>
  )
}
