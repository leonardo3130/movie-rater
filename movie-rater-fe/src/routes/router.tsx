import { createBrowserRouter, Navigate } from 'react-router'
import { LoginPage } from '../features/authentication/pages/LoginPage'
import { RegisterPage } from '../features/authentication/pages/RegisterPage'
import { ResetPasswordPage } from '../features/authentication/pages/ResetPasswordPage'
import { ProtectedRoute } from './ProtectedRoute'
import { MoviesPage } from '../features/movies/pages/MoviesPage'
import { TvShowsPage } from '../features/tvshows/pages/TvShowsPage'
import { TvShowDetailsPage } from '../features/tvshows/pages/TvShowDetailsPage'
import { TvSeasonPage } from '../features/tvshows/pages/TvSeasonPage'
import { TvEpisodePage } from '../features/tvshows/pages/TvEpisodePage'
import { AppLayout } from '../features/layout/components/AppLayout'
import { FavoritesPage } from '../features/user-movie/pages/FavoritesPage'
import { WatchlistPage } from '../features/user-movie/pages/WatchlistPage'
import { InvitePage } from '../features/groups/pages/InvitePage'
import { AcceptInvitePage } from '../features/groups/pages/AcceptInvitePage'
import { WatchHistoryPage } from '../features/movies/pages/WatchHistoryPage'
import { WatchSessionDetailPage } from '../features/movies/pages/WatchSessionDetailPage'
import { RatingsPage } from '../features/ratings/pages/RatingsPage'
import { DashboardPage } from '../features/dashboard/pages/DashboardPage'
import { ListsPage } from '../features/movie-lists/pages/ListsPage'
import { MovieListDetailPage } from '../features/movie-lists/pages/MovieListDetailPage'
import { AdminRoute } from './AdminRoute'
import { LazyAdminPage } from './LazyAdminPage'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: '/dashboard',
            element: <DashboardPage />,
          },
          {
            path: '/movies',
            element: <MoviesPage />,
          },
          {
            path: '/movies/:tmdbId',
            element: <MoviesPage />,
          },
          {
            path: '/favorites',
            element: <FavoritesPage />,
          },
          {
            path: '/watchlist',
            element: <WatchlistPage />,
          },
          {
            path: '/tv',
            element: <TvShowsPage />,
          },
          {
            path: '/tv/:tmdbId',
            element: <TvShowDetailsPage />,
          },
          {
            path: '/tv/:tmdbId/season/:seasonNumber',
            element: <TvSeasonPage />,
          },
          {
            path: '/tv/:tmdbId/season/:seasonNumber/episode/:episodeNumber',
            element: <TvEpisodePage />,
          },
          {
            path: '/lists',
            element: <ListsPage />,
          },
          {
            path: '/lists/:listId',
            element: <MovieListDetailPage />,
          },
          {
            path: '/watch-history',
            element: <WatchHistoryPage />,
          },
          {
            path: '/watch-history/:id',
            element: <WatchSessionDetailPage />,
          },
          {
            path: '/ratings',
            element: <RatingsPage />,
          },
          {
            path: '/invite',
            element: <InvitePage />,
          },
          {
            path: '/invite/accept',
            element: <AcceptInvitePage />,
          },
          {
            element: <AdminRoute />,
            children: [
              {
                path: '/admin',
                element: <LazyAdminPage />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />,
  },
])
