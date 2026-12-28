import type { ReactNode } from 'react'

interface DashboardMessageProps {
  title: string
  description?: string
  action: ReactNode
}

export function DashboardMessage({ title, description, action }: DashboardMessageProps) {
  return (
    <div className="flex flex-col items-center gap-5 py-10 text-center">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {description && <p className="max-w-md text-base text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}
