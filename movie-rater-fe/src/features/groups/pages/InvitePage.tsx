import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Copy, Loader2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useId, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Controller } from 'react-hook-form'
import { Label } from '@/components/ui/label'
import { PageHeader } from '../../layout/components/PageHeader'
import { PopcornLogo } from '../../layout/components/PopcornLogo'
import { Ticket } from '../../layout/components/Ticket'
import { inviteSchema, type InviteFormValues } from '../schemas/invite.schema'
import { inviteInGroup } from '@/src/api/endpoints/group'
import { useGroups } from '../hooks/use-groups'
import { CreateGroupDialog } from '../components/CreateGroupDialog'
import { UsernameSuggestInput } from '../components/UsernameSuggestInput'
import { useI18n } from '@src/i18n/use-i18n'
import { getApiErrorMessage } from '@src/api/errors'

interface InviteResult {
  inviteToken: string
  expiresAt: string
  invitationId: string
}

export function InvitePage() {
  const [result, setResult] = useState<InviteResult | null>(null)
  const [openModal, setOpenModal] = useState<boolean>(false);
  const groups = useGroups();
  const { t, formatDate } = useI18n();

  const {
    handleSubmit,
    formState: { errors },
    reset,
    control
  } = useForm<InviteFormValues>({
    resolver: zodResolver(inviteSchema),
  })

  const mutation = useMutation({
    mutationFn: inviteInGroup,
    onSuccess: (data) => {
      setResult({
        inviteToken: data.inviteToken,
        expiresAt: data.expiresAt,
        invitationId: data.invitationId,
      })
      toast.success(t('groups.invite.invitationSentToast'))
      reset()
    },
    onError: (error: unknown) => {
      const message = getApiErrorMessage(error, t('groups.invite.failed'))
      toast.error(message)
    },
  })

  const onSubmit = (values: InviteFormValues) => {
    setResult(null)
    mutation.mutate(values)
  }

  const copyToken = () => {
    if (result) {
      navigator.clipboard.writeText(result.inviteToken)
      toast.success(t('groups.invite.tokenCopied'))
    }
  }

  const copyLink = () => {
    if (result) {
      navigator.clipboard.writeText(`${window.location.origin}/invite/accept?token=${result.inviteToken}`)
      toast.success(t('groups.invite.linkCopied'))
    }
  }

  return (
    <div className="space-y-12 px-6 pt-10 pb-24">
      <PageHeader title={t('groups.invite.title')} subtitle={t('groups.invite.description')} />

      <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
        <section>
          <h2 className="text-2xl font-bold tracking-tight">{t('groups.invite.sendTitle')}</h2>
          <p className="mt-1 mb-6 text-base text-muted-foreground">
            {t('groups.invite.sendDescription')}
          </p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="inviteeUsername">{t('groups.invite.inviteeUsername')}</Label>
            <Controller
              name="inviteeUsername"
              control={control}
              render={({ field }) => (
                <UsernameSuggestInput
                  id="inviteeUsername"
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder={t('groups.invite.usernamePlaceholder')}
                  aria-invalid={!!errors.inviteeUsername}
                />
              )}
            />
            {errors.inviteeUsername && (
              <p className="text-xs text-destructive">{errors.inviteeUsername.message}</p>
            )}
          </div>

          <div className='flex flex-wrap items-end gap-3'>
            <div className="min-w-40 flex-1">
              <Controller
                name="groupId"
                control={control}
                render={({ field }) => {
                  const selectedGroup = groups.data?.find(
                    (g) => g.id === field.value
                  );
                  return (
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="groupId">{t('common.group')}</Label>
                      <Select value={field.value ?? ''} onValueChange={field.onChange} >
                        <SelectTrigger className="w-full">
                                                    <SelectValue placeholder={t('common.selectGroup')} >
                            {selectedGroup?.name}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>{t('common.groups')}</SelectLabel>
                            {!(groups.isPending || groups.isLoading) && groups.data && groups.data.map(g =>
                              <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </div>
                  )
                }}
              />
              {errors.groupId && (
                <p className="text-xs text-destructive">{errors.groupId.message}</p>
              )}
            </div>
            <Button type="button" variant="outline" onClick={() => setOpenModal(true)}>
              <Plus className="size-4" />
              {t('groups.invite.addGroup')}
            </Button>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
            {t('groups.invite.send')}
          </Button>
        </form>
        </section>

        {result && (
          <section aria-live="polite">
            <h2 className="text-2xl font-bold tracking-tight">{t('groups.invite.sentTitle')}</h2>
            <p className="mt-1 mb-6 text-base text-muted-foreground">
              {t('groups.invite.sentDescription')}
            </p>
            <Ticket stub={<PopcornLogo className="h-16 sm:h-20" />}>
              <div className="space-y-5 p-5 text-base sm:px-7">
                <CopyField
                  label={t('groups.invite.acceptByVisiting')}
                  value={`${window.location.origin}/invite/accept?token=${result.inviteToken}`}
                  copyLabel={t('groups.invite.copyLink')}
                  onCopy={copyLink}
                />
                <CopyField
                  label={t('groups.invite.tokenLabel')}
                  value={result.inviteToken}
                  copyLabel={t('groups.invite.copyToken')}
                  onCopy={copyToken}
                />
                <p className="text-muted-foreground">
                  {t('groups.invite.expires', { date: formatDate(result.expiresAt) })}
                </p>
              </div>
            </Ticket>
          </section>
        )}
      </div>

      <CreateGroupDialog open={openModal} onOpenChange={setOpenModal} />
    </div>
  )
}

interface CopyFieldProps {
  label: string
  value: string
  copyLabel: string
  onCopy: () => void
}

function CopyField({ label, value, copyLabel, onCopy }: CopyFieldProps) {
  const id = useId()

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input id={id} readOnly value={value} className="font-mono text-sm" />
        <Button variant="outline" size="icon" aria-label={copyLabel} title={copyLabel} onClick={onCopy}>
          <Copy className="size-4" />
        </Button>
      </div>
    </div>
  )
}
