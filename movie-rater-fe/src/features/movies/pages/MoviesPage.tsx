import { useEffect, useRef } from 'react'
import { useParams } from 'react-router'
import { MovieHero } from '../components/MovieHero'
import { MovieSearchBar } from '../components/MovieSearchBar'
import { MovieRow } from '../components/MovieRow'
import { MovieGrid } from '../components/MovieGrid'
import { MovieDetailsDialog } from '../components/MovieDetailsDialog'
import { useMoviesStore } from '@src/stores/movies-store'
import { useTopRated } from '../hooks/use-top-rated'
import { usePopular } from '../hooks/use-popular'
import { useNowPlaying } from '../hooks/use-now-playing'
import { useSearchMovies } from '../hooks/use-search-movies'
import { useDiscoverMovies } from '../hooks/use-discover-movies'
import { useI18n } from '@src/i18n/use-i18n'

export function MoviesPage() {
  const { tmdbId } = useParams<{ tmdbId: string }>()
  const { t } = useI18n()
  const mode = useMoviesStore((s) => s.mode)
  const searchQuery = useMoviesStore((s) => s.searchQuery)
  const pages = useMoviesStore((s) => s.pages)
  const setPage = useMoviesStore((s) => s.setPage)
  const discoverFilters = useMoviesStore((s) => s.discoverFilters)

  const { data: topRated, isLoading: topRatedLoading } = useTopRated(pages.topRated)
  const { data: popular, isLoading: popularLoading } = usePopular(pages.popular)
  const { data: nowPlaying, isLoading: nowPlayingLoading } = useNowPlaying(pages.nowPlaying)
  const { data: searchResults, isLoading: searchLoading } = useSearchMovies(searchQuery, pages.search)
  const { data: discoverResults, isLoading: discoverLoading } = useDiscoverMovies(discoverFilters, pages.discover)

  // The hero always shows the first page, whatever page the row below is on.
  const { data: featured, isLoading: featuredLoading } = useNowPlaying(1)
  const heroMovie = featured?.results.find((movie) => movie.backdropUrl)
  const showHero = mode === 'home' && (featuredLoading || !!heroMovie)

  // The hero comes and goes with the mode: keep the search bar in sight when it does.
  const searchRef = useRef<HTMLDivElement>(null)
  const previousMode = useRef(mode)
  useEffect(() => {
    if (previousMode.current === mode) return
    previousMode.current = mode
    if (mode === 'home') searchRef.current?.scrollIntoView({ block: 'center' })
    else window.scrollTo({ top: 0 })
  }, [mode])

  return (
    <div>
      {showHero && <MovieHero movie={heroMovie} />}
      <div className="space-y-12 p-6">
        <div ref={searchRef}>
          <MovieSearchBar />
        </div>

        {mode === 'home' && (
          <>
            <MovieRow
              title={t('movies.page.topRated')}
              ranked
              movies={topRated?.results}
              isLoading={topRatedLoading}
              page={pages.topRated}
              totalPages={topRated?.totalPages}
              onPageChange={(p) => setPage('topRated', p)}
            />
            <MovieRow
              title={t('movies.page.popular')}
              movies={popular?.results}
              isLoading={popularLoading}
              page={pages.popular}
              totalPages={popular?.totalPages}
              onPageChange={(p) => setPage('popular', p)}
            />
            <MovieRow
              title={t('movies.page.nowPlaying')}
              movies={nowPlaying?.results}
              isLoading={nowPlayingLoading}
              page={pages.nowPlaying}
              totalPages={nowPlaying?.totalPages}
              onPageChange={(p) => setPage('nowPlaying', p)}
            />
          </>
        )}

        {mode === 'search' && (
          <MovieGrid
            movies={searchResults?.results}
            isLoading={searchLoading}
            totalPages={searchResults?.totalPages}
            category="search"
          />
        )}

        {mode === 'discover' && (
          <MovieGrid
            movies={discoverResults?.results}
            isLoading={discoverLoading}
            totalPages={discoverResults?.totalPages}
            category="discover"
          />
        )}
      </div>

      {tmdbId && <MovieDetailsDialog />}
    </div>
  )
}