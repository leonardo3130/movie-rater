import type { ReactNode } from 'react'
import { useI18n } from '@src/i18n/use-i18n'
import { CinemaScene } from '../../layout/components/CinemaScene'
import { PopcornLogo } from '../../layout/components/PopcornLogo'

interface AuthLayoutProps {
  children: ReactNode
  title: string
  subtitle?: string
}

/** Sign-in pages: a panel in front of an empty theater, before the movie starts. */
export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  const { t } = useI18n()

  return (
    <div className="relative isolate flex min-h-dvh flex-col items-center justify-center gap-7 px-4 py-10">
      <div aria-hidden="true" className="fixed inset-0 -z-10">
        <CinemaScene seated={0} />
        <div className="absolute inset-0 bg-background/45" />
      </div>
      <div className="w-full max-w-md rounded-lg bg-background/95 px-6 py-9 sm:px-10">
        <p className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
          <PopcornLogo className="h-9" />
          {t('app.brand')}
        </p>
        <h1 className="mt-7 text-4xl leading-none font-extrabold tracking-[-0.035em] text-balance break-words">
          {title}
        </h1>
        {subtitle && <p className="mt-2.5 text-base text-muted-foreground">{subtitle}</p>}
        <div className="mt-7 space-y-6">{children}</div>
      </div>
      <p className="max-w-md text-center text-base text-balance text-foreground/85">
        {t('app.tagline')}
      </p>
    </div>
  )
}
