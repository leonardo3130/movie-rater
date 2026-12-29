import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { HeroBackdrop } from '../../movies/components/HeroBackdrop'
import { heroTitleSize } from '../../movies/hero-title'

interface TvHeroProps {
  title: string
  backdropUrl: string | null
  /** Links back, above the title */
  navigation: ReactNode
  /** Line under the title */
  subtitle?: ReactNode
  actions: ReactNode
}

/** Full-width opening of a series or episode page. */
export function TvHero({ title, backdropUrl, navigation, subtitle, actions }: TvHeroProps) {
  return (
    // Slides under the top bar and past the page's maximum width.
    <header className="relative left-1/2 -mt-16 flex min-h-[34rem] w-screen -translate-x-1/2 flex-col md:min-h-[40rem]">
      <HeroBackdrop src={backdropUrl} />
      <div className="relative mx-auto flex w-full max-w-[90rem] flex-1 flex-col justify-between gap-16 px-6 pt-24 pb-10">
        <div className="flex flex-wrap gap-x-5 gap-y-2">{navigation}</div>
        <div className="space-y-5">
          <h1
            className={cn(
              'max-w-5xl font-black tracking-[-0.045em] text-balance break-words',
              heroTitleSize(title),
            )}
          >
            {title}
          </h1>
          {subtitle && <div className="text-lg text-foreground/85">{subtitle}</div>}
          <div className="flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </header>
  )
}
