import type { DashboardResponseDto } from '@src/types/dashboard'
import { useI18n } from '@src/i18n/use-i18n'
import { PopcornBucket } from '../../movies/components/PopcornBucket'

export function StatsStrip({ data }: { data: DashboardResponseDto }) {
  const { t, formatNumber } = useI18n()
  const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1 }

  return (
    <section className="flex flex-wrap items-center gap-x-18 gap-y-10">
      {data.averageRating > 0 && (
        <div className="flex items-center gap-6">
          <PopcornBucket value={Math.round(data.averageRating * 2) / 2} className="w-36" />
          <Stat
            value={formatNumber(data.averageRating, oneDecimal)}
            label={t('dashboard.stats.averageRating')}
          />
        </div>
      )}
      <div className="grid flex-1 grid-cols-2 gap-x-10 gap-y-8 sm:min-w-[26rem] md:grid-cols-4">
        <Stat value={formatNumber(data.moviesThisMonth)} label={t('dashboard.stats.thisMonth')} />
        <Stat value={formatNumber(data.moviesThisYear)} label={t('dashboard.stats.thisYear')} />
        <Stat
          value={formatNumber(data.rewatchCount)}
          label={t('dashboard.stats.rewatches', { count: data.rewatchCount })}
        />
        {/* Without a movie rated by two people there is nothing to compare */}
        {data.biggestDisagreement && (
          <Stat
            value={formatNumber(10 - data.averageDisagreement, oneDecimal)}
            label={t('dashboard.stats.compatibility')}
            hint={t('dashboard.stats.compatibilityHint')}
          />
        )}
      </div>
    </section>
  )
}

function Stat({ value, label, hint }: { value: string; label: string; hint?: string }) {
  return (
    <div title={hint}>
      <p className="text-6xl leading-none font-extrabold tracking-tight tabular-nums">{value}</p>
      <p className="mt-2 text-base text-muted-foreground">{label}</p>
    </div>
  )
}
