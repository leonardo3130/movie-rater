import { useId } from 'react'
import { cn } from '@/lib/utils'
import { pointFill } from '../rating-scale'
import { PopcornKernel } from './PopcornKernel'

/** Where each piece lands in the pile, in percent of the bucket's box, bottom row first. */
const PILE = [
  [17, 31],
  [34, 31],
  [51, 31],
  [66, 31],
  [25, 21],
  [42, 20],
  [59, 21],
  [33, 11],
  [51, 11],
  [42, 1],
]

const STRIPES = [
  'M40.0 126L57.8 126L76.4 278L64.0 278Z',
  'M57.8 126L75.6 126L88.9 278L76.4 278Z',
  'M75.6 126L93.3 126L101.3 278L88.9 278Z',
  'M93.3 126L111.1 126L113.8 278L101.3 278Z',
  'M111.1 126L128.9 126L126.2 278L113.8 278Z',
  'M128.9 126L146.7 126L138.7 278L126.2 278Z',
  'M146.7 126L164.4 126L151.1 278L138.7 278Z',
  'M164.4 126L182.2 126L163.6 278L151.1 278Z',
  'M182.2 126L200.0 126L176.0 278L163.6 278Z',
]

const BUCKET = 'M40 126H200L176 278H64Z'

/** Decorative bucket that fills up with one piece of popcorn per rating point. */
export function PopcornBucket({ value, className }: { value: number; className?: string }) {
  const id = useId().replace(/\W/g, '')

  return (
    <div aria-hidden="true" className={cn('relative aspect-[240/280]', className)}>
      {PILE.slice(0, Math.ceil(value)).map(([left, top], i) => (
        <div
          key={`${left}-${top}`}
          className="absolute w-[23%] motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:slide-in-from-bottom-4 motion-safe:duration-300"
          style={{ left: `${left}%`, top: `${top}%` }}
        >
          <PopcornKernel fill={pointFill(i + 1, value)} />
        </div>
      ))}
      <svg viewBox="0 0 240 280" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id={`side-${id}`} x1="0" x2="1">
            <stop offset="0" stopOpacity="0.7" />
            <stop offset="0.35" stopOpacity="0" />
            <stop offset="0.55" stopOpacity="0.05" />
            <stop offset="1" stopOpacity="0.8" />
          </linearGradient>
          <linearGradient id={`down-${id}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0.3" stopOpacity="0" />
            <stop offset="1" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        {STRIPES.map((path, i) => (
          <path key={path} d={path} fill={i % 2 === 0 ? '#b8141c' : '#eadcc2'} />
        ))}
        <path d={BUCKET} fill={`url(#side-${id})`} />
        <path d={BUCKET} fill={`url(#down-${id})`} />
      </svg>
    </div>
  )
}
