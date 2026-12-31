import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ReceivedInvitationDto } from '@src/types/groups'
import { useI18n } from '@src/i18n/use-i18n'
import { PopcornLogo } from '../../layout/components/PopcornLogo'
import { Ticket } from '../../layout/components/Ticket'
import { useAcceptInvitation, useDeclineInvitation } from '../hooks/use-answer-invitation'

export function ReceivedInvitationTicket({ invitation }: { invitation: ReceivedInvitationDto }) {
  const { t, formatDate } = useI18n()
  const accept = useAcceptInvitation()
  const decline = useDeclineInvitation()
  const pending = accept.isPending || decline.isPending

  return (
    <Ticket stub={<PopcornLogo className="h-14 sm:h-18" />}>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 p-5 text-base sm:px-7">
        <div className="min-w-0 flex-[1_1_14rem]">
          <p className="text-muted-foreground">
            {t('groups.received.from', { name: invitation.inviterUsername })}
          </p>
          <h3 className="text-xl leading-tight font-bold tracking-tight break-words sm:text-3xl">
            {invitation.groupName}
          </h3>
          <p className="mt-1.5 text-muted-foreground">
            {t('groups.memberCount', { count: invitation.memberCount })}
            {' · '}
            {t('groups.expires', {
              date: formatDate(invitation.expiresAt, { day: 'numeric', month: 'long' }),
            })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button disabled={pending} onClick={() => accept.mutate(invitation)}>
            {accept.isPending && <Loader2 className="animate-spin" />}
            {t('groups.received.accept')}
          </Button>
          <Button variant="ghost" disabled={pending} onClick={() => decline.mutate(invitation)}>
            {decline.isPending && <Loader2 className="animate-spin" />}
            {t('groups.received.decline')}
          </Button>
        </div>
      </div>
    </Ticket>
  )
}
