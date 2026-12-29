import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CardActionProps {
  icon: LucideIcon
  label: string
  onClick: () => void
  /** Set for on/off actions such as favorites */
  active?: boolean
  activeClassName?: string
}

export function CardAction({ icon: Icon, label, onClick, active, activeClassName }: CardActionProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        'flex h-11 max-w-11 min-w-0 flex-1 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
        active && activeClassName,
      )}
    >
      <Icon className="size-5" fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
