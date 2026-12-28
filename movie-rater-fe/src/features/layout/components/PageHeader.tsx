import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  subtitle?: ReactNode
  /** Filters or buttons, on the right when there is room */
  children?: ReactNode
}

export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
      <div className="min-w-0">
        <h1 className="text-5xl leading-none font-extrabold tracking-[-0.035em] text-balance break-words sm:text-6xl">
          {title}
        </h1>
        {subtitle && (
          <div className="mt-3 max-w-prose text-base text-muted-foreground">{subtitle}</div>
        )}
      </div>
      {children && (
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
          {children}
        </div>
      )}
    </header>
  )
}
