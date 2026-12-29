import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { MovieCard } from './MovieCard'
import { useI18n } from '@src/i18n/use-i18n'
import type { MovieSummaryDto } from '@src/types/movie'

interface MovieRowProps {
  title: string
  /** Shows each movie's position as a large numeral */
  ranked?: boolean
  movies: MovieSummaryDto[] | undefined
  isLoading: boolean
  page: number
  totalPages?: number
  onPageChange: (page: number) => void
}

const SCROLL_AMOUNT = 800
const CARD_WIDTH = 'w-40 shrink-0 md:w-48'

export function MovieRow({ title, ranked = false, movies, isLoading, page, totalPages, onPageChange }: MovieRowProps) {
  const { t } = useI18n()
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return
    const amount = direction === 'left' ? -SCROLL_AMOUNT : SCROLL_AMOUNT
    scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' })
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
          {totalPages && totalPages > 1 && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-xs"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
              >
                <ChevronLeft className="size-3" />
              </Button>
              <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                {page} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
              >
                <ChevronRight className="size-3" />
              </Button>
            </div>
          )}
        </div>
        <div className="hidden gap-1 sm:flex">
          <Button variant="ghost" size="icon" aria-label={t('common.previous')} onClick={() => scroll('left')}>
            <ChevronLeft className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label={t('common.next')} onClick={() => scroll('right')}>
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2 scrollbar-none scroll-smooth"
      >
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`${CARD_WIDTH} space-y-2`}>
                <Skeleton className="aspect-[2/3] w-full rounded-lg" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))
          : movies?.map((movie, i) => (
              <div key={movie.tmdbId} className="flex shrink-0">
                {ranked && (
                  <span
                    aria-hidden="true"
                    className="-mr-2 min-w-16 text-right text-[10rem] leading-60 font-black tracking-[-0.08em] text-[#453b38] select-none md:min-w-24 md:text-[13rem] md:leading-72"
                  >
                    {(page - 1) * movies.length + i + 1}
                  </span>
                )}
                <div className={`relative ${CARD_WIDTH}`}>
                  <MovieCard movie={movie} />
                </div>
              </div>
            ))}
      </div>
    </section>
  )
}