import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useI18n } from '@src/i18n/use-i18n'
import { createGroupSchema, type CreateGroupFormValues } from '../schemas/create-group.schema'

interface GroupNameFormProps {
  defaultName?: string
  submitLabel: string
  pending: boolean
  onSubmit: (name: string) => void
  onCancel: () => void
}

export function GroupNameForm({
  defaultName = '',
  submitLabel,
  pending,
  onSubmit,
  onCancel,
}: GroupNameFormProps) {
  const { t } = useI18n()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateGroupFormValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: { groupName: defaultName },
  })

  return (
    <form onSubmit={handleSubmit((values) => onSubmit(values.groupName))} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="groupName">{t('groups.nameDialog.label')}</Label>
        <Input
          id="groupName"
          autoComplete="off"
          placeholder={t('groups.nameDialog.placeholder')}
          aria-invalid={!!errors.groupName}
          aria-describedby={errors.groupName ? 'groupName-error' : undefined}
          {...register('groupName')}
        />
        {errors.groupName && (
          <p id="groupName-error" className="text-xs text-destructive">
            {errors.groupName.message}
          </p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={pending}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
