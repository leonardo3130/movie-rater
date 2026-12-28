import { Bookmark, Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@src/i18n/use-i18n'
import { useToggleFavorite } from '../hooks/use-toggle-favorite'
import { useToggleWatchlist } from '../hooks/use-toggle-watchlist'

interface HeroTogglesProps {
  movieId: string
  isFavorite: boolean
  isInWatchlist: boolean
}

/** Favorite and watchlist buttons on top of full-width artwork. */
export function HeroToggles({ movieId, isFavorite, isInWatchlist }: HeroTogglesProps) {
  const { t } = useI18n()
  const toggleFavorite = useToggleFavorite()
  const toggleWatchlist = useToggleWatchlist()

  return (
    <>
      <Button
        size="lg"
        variant="glass"
        aria-pressed={isFavorite}
        onClick={() => toggleFavorite.mutate({ movieId, value: !isFavorite })}
      >
        <Heart className="size-5" fill={isFavorite ? 'currentColor' : 'none'} />
        {t('nav.favorites')}
      </Button>
      <Button
        size="lg"
        variant="glass"
        aria-pressed={isInWatchlist}
        onClick={() => toggleWatchlist.mutate({ movieId, value: !isInWatchlist })}
      >
        <Bookmark className="size-5" fill={isInWatchlist ? 'currentColor' : 'none'} />
        {t('nav.watchlist')}
      </Button>
    </>
  )
}
