import type { ReactNode } from 'react'

interface PageMessageProps {
  title: string
  description?: string
  action?: ReactNode
}

/** Stands in for the content when there is nothing to show or something went wrong. */
export function PageMessage({ title, description, action }: PageMessageProps) {
  return (
    <div className="flex flex-col items-center gap-5 py-16 text-center">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        {description && <p className="max-w-md text-base text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}
