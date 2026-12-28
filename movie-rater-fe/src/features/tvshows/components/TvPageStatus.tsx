import { Skeleton } from '@/components/ui/skeleton'
import { BackLink } from '../../layout/components/BackLink'
import { PageMessage } from '../../layout/components/PageMessage'
import { useI18n } from '@src/i18n/use-i18n'

export function TvPageSkeleton() {
  return (
    <div className="space-y-6 px-6 pt-8 pb-24">
      <Skeleton className="h-96" />
      <Skeleton className="h-6 w-80 max-w-full" />
      <Skeleton className="h-24 max-w-3xl" />
    </div>
  )
}

export function TvPageNotFound({ message }: { message: string }) {
  const { t } = useI18n()

  return (
    <div className="px-6 pt-8 pb-24">
      <BackLink to="/tv">{t('tv.details.backToTv')}</BackLink>
      <PageMessage title={message} />
    </div>
  )
}
