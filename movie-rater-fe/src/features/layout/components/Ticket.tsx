import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface TicketProps {
  /** The part on the left of the perforation */
  stub: ReactNode
  children: ReactNode
  className?: string
}

/** Cinema ticket with a perforated stub. */
export function Ticket({ stub, children, className }: TicketProps) {
  return (
    <div className={cn('flex overflow-hidden rounded-lg bg-popover', className)}>
      <div className="relative flex w-20 shrink-0 flex-col items-center justify-center border-r-3 border-dotted border-background px-1 py-5 text-center sm:w-32">
        {stub}
        <span
          aria-hidden="true"
          className="absolute -top-3 -right-3 size-5.5 rounded-full bg-background"
        />
        <span
          aria-hidden="true"
          className="absolute -right-3 -bottom-3 size-5.5 rounded-full bg-background"
        />
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
