import { Link } from 'react-router'
import { useI18n } from '@src/i18n/use-i18n'
import { PopcornLogo } from './PopcornLogo'

export function BrandLink({ onClick }: { onClick?: () => void }) {
  const { t } = useI18n()
  return (
    <Link
      to="/dashboard"
      onClick={onClick}
      className="flex shrink-0 items-center gap-2.5 text-lg font-extrabold tracking-tight"
    >
      <PopcornLogo className="h-8 w-auto" />
      {t('app.brand')}
    </Link>
  )
}
