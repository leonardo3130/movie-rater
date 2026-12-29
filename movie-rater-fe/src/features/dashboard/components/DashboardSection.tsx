import type { ReactNode } from 'react'

interface DashboardSectionProps {
  title: string
  hint?: string
  children: ReactNode
}

export function DashboardSection({ title, hint, children }: DashboardSectionProps) {
  return (
    <section className="min-w-0">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      {hint && <p className="mt-1 text-base text-muted-foreground">{hint}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}
