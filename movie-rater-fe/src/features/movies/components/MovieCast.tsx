import { useI18n } from '@src/i18n/use-i18n'
import type { CastMemberDto } from '@src/types/movie'

export function MovieCast({ cast }: { cast: CastMemberDto[] }) {
  const { t } = useI18n()

  return (
    <section className="space-y-4">
      <h3 className="text-2xl font-bold tracking-tight">{t('movies.details.cast')}</h3>
      <ul className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
        {cast.map((person) => (
          <li key={person.id} className="w-24 shrink-0">
            <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg bg-muted text-2xl font-bold text-muted-foreground">
              {person.profileUrl ? (
                <img
                  src={person.profileUrl}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover"
                />
              ) : (
                <span aria-hidden="true">{person.name.charAt(0)}</span>
              )}
            </div>
            <p className="mt-2 line-clamp-2 text-sm leading-tight font-semibold">{person.name}</p>
            {person.character && (
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                {person.character}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
