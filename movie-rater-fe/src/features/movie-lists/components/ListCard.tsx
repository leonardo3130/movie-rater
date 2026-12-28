import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import type { MovieListSummaryDto } from '@src/types/movie-list'
import { useI18n } from '@src/i18n/use-i18n'
import { CardAction } from '../../movies/components/CardAction'
import { ListCover } from './ListCover'

interface ListCardProps {
  list: MovieListSummaryDto
  onEdit: () => void
  onDelete: () => void
}

export function ListCard({ list, onEdit, onDelete }: ListCardProps) {
  const { t } = useI18n()

  return (
    <article className="min-w-0">
      <Link
        to={`/lists/${list.id}`}
        className="group block rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ListCover posterUrls={list.posterUrls} />
        <h2 className="mt-4 text-2xl leading-tight font-bold tracking-tight break-words transition-colors group-hover:text-gold">
          {list.name}
        </h2>
        <p className="mt-1 text-base text-muted-foreground">
          {t('lists.movieCount', { count: list.movieCount })},{' '}
          {(list.isPrivate ? t('lists.private') : t('lists.shared')).toLowerCase()}
        </p>
        {list.description && (
          <p className="mt-1 line-clamp-2 text-base break-words">{list.description}</p>
        )}
      </Link>
      {list.isOwner && (
        <div className="-ml-3 flex">
          <CardAction
            icon={Pencil}
            label={t('lists.card.editAria', { name: list.name })}
            onClick={onEdit}
          />
          <CardAction
            icon={Trash2}
            label={t('lists.card.deleteAria', { name: list.name })}
            onClick={onDelete}
          />
        </div>
      )}
    </article>
  )
}
