import { useState } from 'react'
import { UserMovieCollection } from '../components/UserMovieCollection'
import { useFavorites } from '../hooks/use-favorites'

const PAGE_SIZE = 20

export function FavoritesPage() {
  const [page, setPage] = useState(1)
  const query = useFavorites(page, PAGE_SIZE)

  return <UserMovieCollection kind="favorites" query={query} page={page} onPageChange={setPage} />
}
