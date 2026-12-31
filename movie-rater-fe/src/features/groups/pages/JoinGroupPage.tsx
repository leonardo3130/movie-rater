import { Link, useLocation, useSearchParams } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button, buttonVariants } from '@/components/ui/button'
import { joinGroup, previewInviteLink } from '@src/api/endpoints/group'
import { useSessionBoot } from '@src/routes/use-session-boot'
import { useAuthStore } from '@src/stores/auth-store'
import { useI18n } from '@src/i18n/use-i18n'
import type { InviteLinkPreviewDto } from '@src/types/groups'
import { AuthLayout } from '../../authentication/components/AuthLayout'
import { useLogout } from '../../layout/hooks/use-logout'
import { useEnterGroup } from '../hooks/use-enter-group'
import { useGroupAction } from '../hooks/use-group-action'

/** Where an invite link leads. Open to everybody: an account is only needed to join. */
export function JoinGroupPage() {
  const { t } = useI18n()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const booting = useSessionBoot()
  const userId = useAuthStore((s) => s.user?.id)

  const preview = useQuery({
    queryKey: ['invite-link-preview', token, userId],
    queryFn: () => previewInviteLink(token),
    enabled: !booting && token !== '',
    staleTime: 0,
  })
  const status = isAxiosError(preview.error) ? preview.error.response?.status : undefined

  if (token === '' || status === 404 || status === 400) {
    return (
      <AuthLayout title={t('groups.join.invalidTitle')} subtitle={t('groups.join.invalidDescription')}>
        <Link to="/groups" className={buttonVariants({ className: 'w-full' })}>
          {t('groups.join.goToGroups')}
        </Link>
      </AuthLayout>
    )
  }

  if (preview.isError) {
    return (
      <AuthLayout title={t('groups.join.failedToLoad')}>
        <Button
          className="w-full"
          disabled={preview.isFetching}
          onClick={() => preview.refetch()}
        >
          {t('common.retry')}
        </Button>
      </AuthLayout>
    )
  }

  if (!preview.data) {
    return (
      <AuthLayout title={t('groups.join.loading')}>
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title={preview.data.groupName}
      subtitle={
        preview.data.joinedGroupId
          ? t('groups.join.alreadyMember')
          : t('groups.join.invitedBy', {
              name: preview.data.inviterUsername,
              members: t('groups.memberCount', { count: preview.data.memberCount }),
            })
      }
    >
      <JoinActions preview={preview.data} token={token} />
    </AuthLayout>
  )
}

function JoinActions({ preview, token }: { preview: InviteLinkPreviewDto; token: string }) {
  const { t } = useI18n()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const enterGroup = useEnterGroup()
  const here = location.pathname + location.search
  const redirect = `?redirect=${encodeURIComponent(here)}`
  const logout = useLogout(here)
  const join = useGroupAction(() => joinGroup(token), {
    failed: 'groups.toast.joinFailed',
    onSuccess: ({ groupId }) => {
      toast.success(t('groups.toast.joined', { name: preview.groupName }))
      enterGroup(groupId)
    },
    affectsContent: true,
  })

  if (!user) {
    return (
      <>
        <p className="text-base">{t('groups.join.needsAccount')}</p>
        <div className="space-y-3">
          <Link
            to={`/register${redirect}`}
            className={buttonVariants({ size: 'lg', className: 'w-full' })}
          >
            {t('groups.join.register')}
          </Link>
          <Link
            to={`/login${redirect}`}
            className={buttonVariants({ variant: 'outline', size: 'lg', className: 'w-full' })}
          >
            {t('groups.join.login')}
          </Link>
        </div>
      </>
    )
  }

  const { joinedGroupId } = preview
  if (joinedGroupId) {
    return (
      <Button size="lg" className="w-full" onClick={() => enterGroup(joinedGroupId)}>
        {t('groups.join.open')}
      </Button>
    )
  }

  return (
    <>
      <Button
        size="lg"
        className="w-full"
        disabled={join.isPending || logout.isPending}
        onClick={() => join.mutate()}
      >
        {join.isPending && <Loader2 className="animate-spin" />}
        {t('groups.join.join')}
      </Button>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <p className="min-w-0 break-words">{t('groups.join.signedInAs', { name: user.username })}</p>
        <Button
          variant="link"
          className="px-0 text-gold"
          disabled={join.isPending || logout.isPending}
          onClick={() => logout.mutate()}
        >
          {t('groups.join.switchAccount')}
        </Button>
      </div>
    </>
  )
}
