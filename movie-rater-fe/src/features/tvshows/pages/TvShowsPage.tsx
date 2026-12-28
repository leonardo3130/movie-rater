import { X } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { PageHeader } from '../../layout/components/PageHeader'
import { TvSearchBar } from '../components/TvSearchBar'
import { TvShowGrid } from '../components/TvShowGrid'
import { useTvStore } from '../stores/tv-store'
import { useDiscoverTv, useSearchTv, useTvGenres } from '../hooks/use-tv'
import { useI18n } from '@src/i18n/use-i18n'

export function TvShowsPage() {
  const searchQuery = useTvStore((s) => s.searchQuery)
  const browseGenre = useTvStore((s) => s.browseGenre)
  const setBrowseGenre = useTvStore((s) => s.setBrowseGenre)
  const page = useTvStore((s) => s.page)
  const { t } = useI18n()
  const { data: results, isLoading: searchLoading } = useSearchTv(searchQuery, page)
  const { data: discoverResults, isLoading: discoverLoading } = useDiscoverTv(
    browseGenre ? String(browseGenre.tmdbId) : null,
    page,
  )
  const { data: genres, isLoading: genresLoading } = useTvGenres()

  const browsing = browseGenre !== null
  const searching = !browsing && searchQuery.trim().length > 0

  return (
    <div className="space-y-12 px-6 pt-10 pb-24">
      <PageHeader title={t('nav.tvShows')} subtitle={t('tv.browse.exploreDescription')} />
      <TvSearchBar />

      {browsing ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl font-bold tracking-tight">
              {browseGenre.name}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setBrowseGenre(null)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
              {t('tv.browse.clearGenre')}
            </Button>
          </div>
          <TvShowGrid
            shows={discoverResults?.results}
            isLoading={discoverLoading}
            totalPages={discoverResults?.totalPages}
            emptyMessage={t('tv.browse.notFoundInGenre', { genre: browseGenre.name })}
          />
        </div>
      ) : searching ? (
        <TvShowGrid
          shows={results?.results}
          isLoading={searchLoading}
          totalPages={results?.totalPages}
        />
      ) : (
        <div>
          <div className="space-y-5">
            <h2 className="text-2xl font-bold tracking-tight">
              {t('tv.browse.browseByGenre')}
            </h2>
            {genresLoading ? (
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 12 }).map((_, i) => (
                  <Skeleton key={i} className="h-11 w-32" />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {genres?.genres.map((genre) => (
                  <button
                    key={genre.tmdbId}
                    type="button"
                    onClick={() => setBrowseGenre({ tmdbId: genre.tmdbId, name: genre.name })}
                    className="h-11 cursor-pointer rounded-lg bg-secondary px-5 text-base font-semibold outline-none transition-colors hover:bg-gold hover:text-background focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}