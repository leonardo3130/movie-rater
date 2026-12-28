import { useId } from 'react'

const PUFFS = [
  [28, 27, 8.5],
  [13, 28, 8],
  [11, 16, 8],
  [25, 12, 9],
  [20, 21, 8.5],
  [32, 18, 5.5],
]

/** One point of a rating: a popped piece of popcorn, or the kernel that did not pop. */
export function PopcornKernel({ popped }: { popped: boolean }) {
  const gradientId = `popcorn-${useId().replace(/\W/g, '')}`

  if (!popped) {
    return (
      <svg viewBox="0 0 40 40" className="block size-full" aria-hidden="true">
        <path d="M20 13C25.5 18 26 27 20 28.5C14 27 14.5 18 20 13Z" fill="#7a5a30" />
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
      </defs>
      <g fill={`url(#${gradientId})`}>
        {PUFFS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
    </svg>
  )
}
