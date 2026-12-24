import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Clapperboard,
  Calendar,
  TrendingUp,
  Star,
  Repeat,
  Flame,
  Award,
  Zap,
  ThumbsUp,
  ThumbsDown,
  Tv,
  Film,
  Gauge,
  UsersRound
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { useDashboard } from '../hooks/use-dashboard'
import type { GenreStatDto, MovieStatDto } from '@src/types/dashboard'
import { useGroups } from '../../groups/hooks/use-groups'
import { useI18n } from '@src/i18n/use-i18n'

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
} as const

function StatCardSkeleton() {
  return (
    <Card className="overflow-hidden border-border/50 bg-card/50">
      <CardContent className="p-5">
        <Skeleton className="h-4 w-24 mb-3" />
        <Skeleton className="h-9 w-16 mb-2" />
        <Skeleton className="h-3 w-20" />
      </CardContent>
    </Card>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  sublabel,
  gradient,
  iconBg,
  iconColor,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | number
  sublabel?: string
  gradient: string
  iconBg: string
  iconColor: string
}) {
  return (
    <motion.div variants={item} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
      <Card className="group relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm transition-shadow hover:shadow-lg hover:shadow-primary/5">
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${gradient}`} />
        <CardContent className="relative p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {label}
              </p>
              <p className="text-3xl font-bold tabular-nums tracking-tight">
                {value}
              </p>
              {sublabel && (
                <p className="text-xs text-muted-foreground">{sublabel}</p>
              )}
            </div>
            <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}>
              <Icon className={`size-5 ${iconColor}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function GenreSection({
  title,
  icon: Icon,
  genres,
  colorClass,
  emptyLabel,
}: {
  title: string
  icon: React.ComponentType<{ className?: string }>
  genres: GenreStatDto[]
  colorClass: string
  emptyLabel: string
}) {
  const maxCount = genres.length > 0 ? Math.max(...genres.map((g) => g.count)) : 1
  const { t } = useI18n()

  return (
    <motion.div variants={item}>
      <Card className="h-full border-border/50 bg-card/50">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Icon className={`size-4 ${colorClass}`} />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {genres.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">{emptyLabel}</p>
          ) : (
            genres.map((genre) => (
              <div key={genre.genreName} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium truncate">{genre.genreName}</span>
                  <span className="ml-2 shrink-0 text-xs text-muted-foreground tabular-nums">
                    {t('dashboard.genres.films', { count: genre.count })}
                    {genre.averageRating > 0 && (
                      <span className="ml-1.5">
                        <span className="text-yellow-500">★</span> {genre.averageRating.toFixed(1)}
                      </span>
                    )}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className={`h-full rounded-full ${colorClass}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${(genre.count / maxCount) * 100}%` }}
                    transition={{ duration: 1, delay: 0.3, ease: 'easeOut' as const }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

function MovieHighlightCard({
  icon: Icon,
  label,
  movie,
  colorClass,
  iconBg,
  emptyLabel,
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  movie: (Pick<MovieStatDto, 'title' | 'averageRating'> & { watchedCount?: number }) | null
  colorClass: string
  iconBg: string
  emptyLabel: string
}) {
  return (
    <motion.div variants={item} whileHover={{ y: -4, transition: { duration: 0.2 } }}>
      <Card className="h-full border-border/50 bg-card/50 transition-shadow hover:shadow-lg hover:shadow-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm">
            <div className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
              <Icon className={`size-4 ${colorClass}`} />
            </div>
            {label}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {movie ? (
            <div className="space-y-2">
              <p className="font-semibold leading-tight line-clamp-2">{movie.title}</p>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="size-3.5 fill-yellow-500 text-yellow-500" />
                  <span className="text-sm font-medium tabular-nums">
                    {movie.averageRating.toFixed(1)}
                  </span>
                </div>
                {movie.watchedCount !== undefined && movie.watchedCount > 1 && (
                  <Badge variant="secondary" className="text-[0.65rem]">
                    {movie.watchedCount}x
                  </Badge>
                )}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground py-2">{emptyLabel}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

function RatingBar({ value, max = 10 }: { value: number; max?: number }) {
  const pct = (value / max) * 100
  const color =
    value >= 8
      ? 'bg-emerald-500'
      : value >= 7
        ? 'bg-chart-3'
        : value >= 5
          ? 'bg-yellow-500'
          : value >= 4
            ? 'bg-orange-500'
            : 'bg-red-500'

  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, delay: 0.5, ease: 'easeOut' as const }}
        />
      </div>
      <span className="text-xs font-medium tabular-nums text-muted-foreground w-5 text-right">
        {value.toFixed(1)}
      </span>
    </div>
  )
}

export function DashboardPage() {
  const [groupId, setGroupId] = useState<string | null>(null);
  const { t } = useI18n()
  const { data, isLoading } = useDashboard(groupId)
  const groups = useGroups();
  const selectedGroup = groups.data && groupId && !groups.isFetching ? groups.data.find(g => g.id == groupId) : undefined
  const hasData = data && data.moviesWatched > 0

  if (isLoading) {
    return (
      <div className="p-6 space-y-8">
        <div className="flex items-center gap-3">
          <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <LayoutDashboard className="size-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{t('dashboard.heading')}</h1>
            <Skeleton className="h-4 w-32 mt-1" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCardSkeleton />
          <StatCardSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-6 w-full" />
              ))}
            </CardContent>
          </Card>
          <Card className="border-border/50 bg-card/50">
            <CardHeader>
              <Skeleton className="h-5 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-6 w-full" />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-3"
      >
        <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <LayoutDashboard className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{t('dashboard.heading')}</h1>
          <p className="text-sm text-muted-foreground">
            {!groupId
              ? t('dashboard.selectGroupStats')
              : hasData
                ? t('dashboard.watchedTogether', { count: data.moviesWatched })
                : t('dashboard.startWatching')}
          </p>
        </div>
        <div className='space-y-2 ml-auto mr-3.5'>
          <Label htmlFor="groupId">
            <UsersRound className="size-3.5 text-muted-foreground" />
            {t('common.group')}
          </Label>
          <Select value={groupId} onValueChange={(value) => {
            setGroupId(value)
          }} >
            <SelectTrigger className="w-full max-w-48">
              {/*displyed value*/}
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
      </motion.div>

      {!hasData ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex min-h-[40vh] flex-col items-center justify-center gap-4"
        >
          <Clapperboard className="size-20 text-muted-foreground/20" />
          <h2 className="text-xl font-semibold text-muted-foreground">{t('dashboard.noMoviesYet')}</h2>
          <p className="text-sm text-muted-foreground max-w-sm text-center">
            {t('dashboard.firstMovieDescription')}
          </p>
        </motion.div>
      ) : (
        <motion.div
          // variants={container}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="space-y-8"
        // initial="hidden"
        // animate="show"
        // className="space-y-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <StatCard
              icon={Clapperboard}
              label={t('dashboard.stats.moviesWatched')}
              value={data.moviesWatched}
              iconBg="bg-blue-500/10"
              iconColor="text-blue-400"
              gradient="bg-gradient-to-br from-blue-500/5 to-transparent"
            />
            <StatCard
              icon={Calendar}
              label={t('dashboard.stats.thisMonth')}
              value={data.moviesThisMonth}
              sublabel={t('dashboard.stats.moviesThisMonth', { count: data.moviesThisMonth })}
              iconBg="bg-emerald-500/10"
              iconColor="text-emerald-400"
              gradient="bg-gradient-to-br from-emerald-500/5 to-transparent"
            />
            <StatCard
              icon={TrendingUp}
              label={t('dashboard.stats.thisYear')}
              value={data.moviesThisYear}
              sublabel={t('dashboard.stats.moviesThisYear', { count: data.moviesThisYear })}
              iconBg="bg-violet-500/10"
              iconColor="text-violet-400"
              gradient="bg-gradient-to-br from-violet-500/5 to-transparent"
            />
            <StatCard
              icon={Star}
              label={t('dashboard.stats.averageRating')}
              value={data.averageRating.toFixed(1)}
              sublabel={t('dashboard.stats.outOf10')}
              iconBg="bg-yellow-500/10"
              iconColor="text-yellow-400"
              gradient="bg-gradient-to-br from-yellow-500/5 to-transparent"
            />
            <StatCard
              icon={Repeat}
              label={t('dashboard.stats.rewatches')}
              value={data.rewatchCount}
              sublabel={t('dashboard.stats.rewatch', { count: data.rewatchCount })}
              iconBg="bg-rose-500/10"
              iconColor="text-rose-400"
              gradient="bg-gradient-to-br from-rose-500/5 to-transparent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatCard
              icon={Flame}
              label={t('dashboard.stats.currentStreak')}
              value={t('dashboard.stats.weeks', { count: data.currentStreak })}
              sublabel={t('dashboard.stats.consecutiveWeeks')}
              iconBg="bg-orange-500/10"
              iconColor="text-orange-400"
              gradient="bg-gradient-to-br from-orange-500/5 to-transparent"
            />
            <StatCard
              icon={Award}
              label={t('dashboard.stats.longestStreak')}
              value={t('dashboard.stats.weeks', { count: data.longestStreak })}
              sublabel={t('dashboard.stats.bestStreak')}
              iconBg="bg-amber-500/10"
              iconColor="text-amber-400"
              gradient="bg-gradient-to-br from-amber-500/5 to-transparent"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <GenreSection
              title={t('dashboard.genres.favorite')}
              icon={ThumbsUp}
              genres={data.favoriteGenres}
              colorClass="bg-gradient-to-r from-chart-1 to-chart-2"
              emptyLabel={t('dashboard.genres.favoriteEmpty')}
            />
            <GenreSection
              title={t('dashboard.genres.mostWatched')}
              icon={Film}
              genres={data.mostWatchedGenres}
              colorClass="bg-gradient-to-r from-chart-3 to-chart-4"
              emptyLabel={t('dashboard.genres.mostWatchedEmpty')}
            />
          </div>

          <div>
            <motion.div variants={item} className="mb-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Zap className="size-4 text-yellow-400" />
                {t('dashboard.movieHighlights')}
              </h2>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <MovieHighlightCard
                icon={ThumbsUp}
                label={t('dashboard.highlights.highestRated')}
                movie={data.highestRatedMovie}
                colorClass="text-emerald-400"
                iconBg="bg-emerald-500/10"
                emptyLabel={t('dashboard.highlights.noRatings')}
              />
              <MovieHighlightCard
                icon={ThumbsDown}
                label={t('dashboard.highlights.lowestRated')}
                movie={data.lowestRatedMovie}
                colorClass="text-red-400"
                iconBg="bg-red-500/10"
                emptyLabel={t('dashboard.highlights.noRatings')}
              />
              <MovieHighlightCard
                icon={Zap}
                label={t('dashboard.highlights.biggestDisagreement')}
                movie={data.biggestDisagreement}
                colorClass="text-orange-400"
                iconBg="bg-orange-500/10"
                emptyLabel={t('dashboard.highlights.rateSameMovies')}
              />
              <MovieHighlightCard
                icon={Tv}
                label={t('dashboard.highlights.highestRatedSeries')}
                movie={data.highestRatedSeries}
                colorClass="text-sky-400"
                iconBg="bg-sky-500/10"
                emptyLabel={t('dashboard.highlights.noSeriesRatings')}
              />
            </div>
          </div>

          <motion.div variants={item}>
            <Card className="border-border/50 bg-card/50">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Gauge className="size-4 text-chart-3" />
                  {t('dashboard.compatibility.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{t('dashboard.compatibility.averageDisagreement')}</p>
                    <p className="text-xs text-muted-foreground">
                      {t('dashboard.compatibility.description')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold tabular-nums">
                      {data.averageDisagreement.toFixed(1)}
                    </p>
                    <p className="text-xs text-muted-foreground">{t('dashboard.compatibility.pointsApart')}</p>
                  </div>
                </div>
                <Separator />
                <div className="space-y-2">
                  <RatingBar value={10 - data.averageDisagreement} max={10} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{t('dashboard.compatibility.perfectMatch')}</span>
                    <span>{t('dashboard.compatibility.score')}</span>
                    <span>{t('dashboard.compatibility.polarOpposites')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
