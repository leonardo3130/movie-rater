import { Button } from '@/components/ui/button'
import { useI18n } from '@src/i18n/use-i18n'

interface PaginationProps {
  page: number
  totalPages: number
  disabled?: boolean
  onChange: (page: number) => void
}

export function Pagination({ page, totalPages, disabled, onChange }: PaginationProps) {
  const { t } = useI18n()

  // A page past the end still needs a way back
  if (totalPages <= 1 && page === 1) return null

  return (
    <nav className="flex items-center justify-center gap-4">
      <Button variant="outline" disabled={page <= 1 || disabled} onClick={() => onChange(page - 1)}>
        {t('common.previous')}
      </Button>
      <span className="text-base text-muted-foreground tabular-nums">
        {page} / {Math.max(totalPages, 1)}
      </span>
      <Button
        variant="outline"
        disabled={page >= totalPages || disabled}
        onClick={() => onChange(page + 1)}
      >
        {t('common.next')}
      </Button>
    </nav>
  )
}
