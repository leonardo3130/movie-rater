import { useRef } from 'react'
import { Copy, Link2, Loader2, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useI18n } from '@src/i18n/use-i18n'
import { useInviteLink } from '../hooks/use-invite-link'

interface InviteLinkFieldProps {
  groupId: string
  groupName: string
  isOwner: boolean
}

/** The link that lets anyone join the group, account or not. */
export function InviteLinkField({ groupId, groupName, isOwner }: InviteLinkFieldProps) {
  const { t, formatDate } = useI18n()
  const { link, create, disable } = useInviteLink(groupId)
  const inputRef = useRef<HTMLInputElement>(null)
  const pending = create.isPending || disable.isPending
  const url = link.data ? `${window.location.origin}/invite/accept?token=${link.data.token}` : ''

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success(t('groups.toast.linkCopied'))
    } catch {
      // No clipboard access: leave the link selected, ready to be copied by hand
      inputRef.current?.select()
      toast.error(t('groups.toast.copyFailed'))
    }
  }

  const share = () =>
    // Rejects when the person closes the share sheet
    navigator
      .share({ title: t('groups.inviteDialog.shareText', { name: groupName }), url })
      .catch(() => undefined)

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-base font-bold">{t('groups.inviteDialog.linkTitle')}</h3>
        <p className="text-muted-foreground">{t('groups.inviteDialog.linkDescription')}</p>
      </div>
      {link.isPending ? (
        <Skeleton className="h-10" />
      ) : link.isError ? (
        <Button variant="outline" onClick={() => link.refetch()}>
          {t('common.retry')}
        </Button>
      ) : !link.data ? (
        <Button className="w-full" disabled={pending} onClick={() => create.mutate(false)}>
          {create.isPending ? <Loader2 className="animate-spin" /> : <Link2 />}
          {t('groups.inviteDialog.createLink')}
        </Button>
      ) : (
        <>
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              readOnly
              value={url}
              aria-label={t('groups.inviteDialog.linkTitle')}
              onFocus={(event) => event.target.select()}
              className="min-w-0 flex-1 font-mono text-sm"
            />
            <Button onClick={copy}>
              <Copy />
              {t('groups.inviteDialog.copy')}
            </Button>
            {'share' in navigator && (
              <Button
                variant="outline"
                size="icon"
                aria-label={t('groups.inviteDialog.share')}
                title={t('groups.inviteDialog.share')}
                onClick={share}
              >
                <Share2 />
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1 text-muted-foreground">
            <p className="mr-auto">
              {t('groups.expires', {
                date: formatDate(link.data.expiresAt, { day: 'numeric', month: 'long' }),
              })}
            </p>
            {isOwner && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  title={t('groups.inviteDialog.replaceHint')}
                  onClick={() => create.mutate(true)}
                >
                  {t('groups.inviteDialog.replace')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={pending}
                  onClick={() => disable.mutate()}
                >
                  {t('groups.inviteDialog.disable')}
                </Button>
              </>
            )}
          </div>
        </>
      )}
    </section>
  )
}
