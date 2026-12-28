import { useState } from 'react'
import { UserMovieCollection } from '../components/UserMovieCollection'
import { useWatchlist } from '../hooks/use-watchlist'

const PAGE_SIZE = 20

export function WatchlistPage() {
  const [page, setPage] = useState(1)
  const query = useWatchlist(page, PAGE_SIZE)

  return <UserMovieCollection kind="watchlist" query={query} page={page} onPageChange={setPage} />
}
