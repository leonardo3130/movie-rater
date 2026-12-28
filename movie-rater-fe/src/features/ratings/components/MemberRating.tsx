import type { ReactNode } from 'react'
import { useI18n } from '@src/i18n/use-i18n'
import { MemberAvatar } from '../../groups/components/MemberAvatar'
import { PopcornRating } from '../../movies/components/PopcornRating'

interface MemberRatingProps {
  rating: { userId: string; username: string; ratingValue: number; review: string | null }
  /** Name above the popcorn, where there is room for it */
  name?: string
  /** Shortens long reviews, for lists */
  clampReview?: boolean
  /** Buttons for the author of the rating */
  actions?: ReactNode
}

/** What one person thought: avatar, popcorn, number and review. */
export function MemberRating({ rating, name, clampReview, actions }: MemberRatingProps) {
  const { formatNumber } = useI18n()

  return (
    <div className="flex gap-3 text-base">
      <MemberAvatar userId={rating.userId} username={rating.username} />
      <div className="min-w-0 flex-1">
        {name && (
          <div className="flex min-h-8 flex-wrap items-center gap-x-2">
            <p className="min-w-0 font-bold break-words">{name}</p>
            {actions}
          </div>
        )}
        <div className="flex min-h-8 items-center gap-2.5">
          <PopcornRating value={rating.ratingValue} className="w-full max-w-52 min-w-0" />
          <strong aria-hidden="true" className="tabular-nums">
            {formatNumber(rating.ratingValue)}
          </strong>
        </div>
        {rating.review && (
          <p
            className={`mt-0.5 leading-normal break-words text-foreground/85 ${clampReview ? 'line-clamp-3' : 'max-w-prose whitespace-pre-line'}`}
          >
            {rating.review}
          </p>
        )}
      </div>
    </div>
  )
}
