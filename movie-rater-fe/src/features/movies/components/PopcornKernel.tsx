import { useId } from 'react'

const PUFFS = [
  [28, 27, 8.5],
  [13, 28, 8],
  [11, 16, 8],
  [25, 12, 9],
  [20, 21, 8.5],
  [32, 18, 5.5],
]

const UNPOPPED = 'M20 13C25.5 18 26 27 20 28.5C14 27 14.5 18 20 13Z'

interface PopcornKernelProps {
  /** How much of this point is given: none (an unpopped kernel), half or all of it */
  fill: 0 | 0.5 | 1
}

/** One point of a rating. */
export function PopcornKernel({ fill }: PopcornKernelProps) {
  const gradientId = `popcorn-${useId().replace(/\W/g, '')}`
  const clipId = `${gradientId}-half`

  if (fill === 0) {
    return (
      <svg viewBox="0 0 40 40" className="block size-full" aria-hidden="true">
        <path d={UNPOPPED} fill="#7a5a30" />
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 40 40" className="block size-full" aria-hidden="true">
      <defs>
        <radialGradient id={gradientId} cx="38%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fffaee" />
          <stop offset="0.6" stopColor="#f3ddb0" />
          <stop offset="1" stopColor="#c98f3c" />
        </radialGradient>
        <clipPath id={clipId}>
          <rect width="20" height="40" />
        </clipPath>
      </defs>
      {fill === 0.5 && (
        <path d={UNPOPPED} fill="#7a5a30" />
      )}
      <g
        fill={`url(#${gradientId})`}
        clipPath={fill === 0.5 ? `url(#${clipId})` : undefined}
      >
        {PUFFS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </svg>
  )
}
