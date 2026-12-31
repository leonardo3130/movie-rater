import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@src/i18n/use-i18n'
import { PageHeader } from '../../layout/components/PageHeader'
import { PageMessage } from '../../layout/components/PageMessage'
import { CreateGroupDialog } from '../components/CreateGroupDialog'
import { GroupRow } from '../components/GroupRow'
import { ReceivedInvitationTicket } from '../components/ReceivedInvitationTicket'
import { useGroups } from '../hooks/use-groups'
import { useReceivedInvitations } from '../hooks/use-received-invitations'

export function GroupsPage() {
  const { t } = useI18n()
  const [creating, setCreating] = useState(false)
  const groups = useGroups()
  const received = useReceivedInvitations()

  return (
    <div className="space-y-12 px-6 pt-10 pb-24">
      <PageHeader title={t('groups.title')} subtitle={t('groups.subtitle')}>
        <Button size="lg" onClick={() => setCreating(true)}>
          <Plus />
          {t('groups.create')}
        </Button>
      </PageHeader>

      {received.isError ? (
        <p className="text-base text-destructive">{t('groups.received.failedToLoad')}</p>
      ) : (
        !!received.data?.length && (
          <section className="space-y-5">
            <h2 className="text-2xl font-bold tracking-tight">{t('groups.received.title')}</h2>
            <ul className="space-y-4">
              {received.data.map((invitation) => (
                <li key={invitation.id}>
                  <ReceivedInvitationTicket invitation={invitation} />
                </li>
              ))}
            </ul>
          </section>
        )
      )}

      {groups.data ? (
        groups.data.length === 0 ? (
          <PageMessage
            title={t('dashboard.noGroups')}
            description={t('dashboard.noGroupsDescription')}
          />
        ) : (
          <section>
            <h2 className="text-2xl font-bold tracking-tight">{t('groups.yours')}</h2>
            <ul className="divide-y">
              {groups.data.map((group) => (
                <GroupRow key={group.id} group={group} />
              ))}
            </ul>
          </section>
        )
      ) : groups.isError ? (
        <PageMessage
          title={t('groups.failedToLoad')}
          action={<Button onClick={() => groups.refetch()}>{t('common.retry')}</Button>}
        />
      ) : (
        <div className="space-y-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      )}

      <CreateGroupDialog open={creating} onOpenChange={setCreating} />
    </div>
  )
}
