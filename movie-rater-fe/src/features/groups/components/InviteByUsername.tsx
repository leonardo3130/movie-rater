import { useState } from 'react'
import { Loader2, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { inviteInGroup } from '@src/api/endpoints/group'
import type { GroupDto } from '@src/types/groups'
import { useI18n } from '@src/i18n/use-i18n'
import { useGroupAction } from '../hooks/use-group-action'
import { useUsernameSuggestions } from '../hooks/use-username-suggestions'
import { MemberAvatar } from './MemberAvatar'

/** Finds people who already have an account. The list stays open to invite several. */
export function InviteByUsername({ group }: { group: GroupDto }) {
  const { t } = useI18n()
  const [search, setSearch] = useState('')
  // Known before the group is fetched again, so the button does not flash back to "Invite"
  const [justInvited, setJustInvited] = useState<string[]>([])
  const suggestions = useUsernameSuggestions(search)
  const hasSearch = search.trim().length > 0

  const invite = useGroupAction(
    (username: string) => inviteInGroup({ groupId: group.id, inviteeUsername: username }),
    {
      failed: 'groups.toast.inviteFailed',
      onSuccess: (_data, username) => setJustInvited((names) => [...names, username]),
    },
  )

  const statusOf = (username: string) => {
    if (group.users.some((u) => u.username === username)) return t('groups.inviteDialog.member')
    if (
      justInvited.includes(username) ||
      group.pendingInvitations.some((i) => i.inviteeUsername === username)
    )
      return t('groups.inviteDialog.invited')
    return null
  }

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-base font-bold">{t('groups.inviteDialog.usernameTitle')}</h3>
        <p className="text-muted-foreground">{t('groups.inviteDialog.usernameDescription')}</p>
      </div>
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t('groups.inviteDialog.usernamePlaceholder')}
          aria-label={t('groups.inviteDialog.usernamePlaceholder')}
          autoComplete="off"
          maxLength={100}
          className="pl-9"
        />
      </div>
      <div aria-live="polite" className="min-h-12">
        {!hasSearch ? null : suggestions.isError ? (
          <p className="py-3 text-destructive">{t('groups.inviteDialog.searchFailed')}</p>
        ) : !suggestions.data ? (
          <p className="flex items-center gap-2 py-3 text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {t('groups.inviteDialog.searching')}
          </p>
        ) : suggestions.data.length === 0 ? (
          <p className="py-3 text-muted-foreground">{t('groups.inviteDialog.noUsersFound')}</p>
        ) : (
          <ul className="max-h-60 divide-y overflow-y-auto">
            {suggestions.data.map(({ id, username }) => {
              const status = statusOf(username)
              const sending = invite.isPending && invite.variables === username
              return (
                <li key={id} className="flex min-h-14 items-center gap-3 py-2">
                  <MemberAvatar userId={id} username={username} decorative />
                  <span className="min-w-0 flex-1 truncate text-base font-semibold">{username}</span>
                  {status ? (
                    <span className="px-3 text-muted-foreground">{status}</span>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={invite.isPending}
                      aria-label={t('groups.inviteDialog.inviteAria', { name: username })}
                      onClick={() => invite.mutate(username)}
                    >
                      {sending && <Loader2 className="animate-spin" />}
                      {t('groups.inviteDialog.invite')}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
