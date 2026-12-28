import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { MovieListSummaryDto } from '@src/types/movie-list'
import { useI18n } from '@src/i18n/use-i18n'
import { PageHeader } from '../../layout/components/PageHeader'
import { PageMessage } from '../../layout/components/PageMessage'
import { DeleteListDialog } from '../components/DeleteListDialog'
import { ListCard } from '../components/ListCard'
import { CreateListDialog, EditListDialog } from '../components/ListFormDialog'
import { useMovieLists } from '../hooks/use-movie-lists'

const gridClassName =
  'grid gap-x-8 gap-y-12 sm:grid-cols-[repeat(auto-fill,minmax(22rem,1fr))]'

export function ListsPage() {
  const { data: lists, isError, refetch } = useMovieLists()
  const { t } = useI18n()
  const [createOpen, setCreateOpen] = useState(false)
  const [editingList, setEditingList] = useState<MovieListSummaryDto | null>(null)
  const [deletingList, setDeletingList] = useState<MovieListSummaryDto | null>(null)

  return (
    <div className="space-y-12 px-6 pt-10 pb-24">
      <PageHeader
        title={t('lists.heading')}
        subtitle={lists && t('lists.count', { count: lists.length })}
      >
        {!!lists?.length && (
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            {t('lists.newList')}
          </Button>
        )}
      </PageHeader>

      {isError ? (
        <PageMessage
          title={t('lists.failedToLoad')}
          description={t('lists.loadErrorDescription')}
          action={<Button onClick={() => refetch()}>{t('common.tryAgain')}</Button>}
        />
      ) : !lists ? (
        <div className={gridClassName}>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="aspect-[8/3]" />
          ))}
        </div>
      ) : lists.length === 0 ? (
        <PageMessage
          title={t('lists.noLists')}
          description={t('lists.noListsDescription')}
          action={
            <Button onClick={() => setCreateOpen(true)}>{t('lists.createFirstList')}</Button>
          }
        />
      ) : (
        <div className={gridClassName}>
          {lists.map((list) => (
            <ListCard
              key={list.id}
              list={list}
              onEdit={() => setEditingList(list)}
              onDelete={() => setDeletingList(list)}
            />
          ))}
        </div>
      )}

      <CreateListDialog open={createOpen} onOpenChange={setCreateOpen} />
      {editingList && (
        <EditListDialog
          open
          onOpenChange={(open) => !open && setEditingList(null)}
          list={editingList}
        />
      )}
      <DeleteListDialog
        open={!!deletingList}
        onOpenChange={(open) => !open && setDeletingList(null)}
        list={deletingList}
      />
    </div>
  )
}
