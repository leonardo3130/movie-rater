using Microsoft.EntityFrameworkCore;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Ratings.DTOs;
using MovieRaterApi.Features.Ratings.Interfaces;
using MovieRaterApi.Features.Shared.Authorization;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Features.Ratings.Services;

public class RatedItemService : IRatedItemService
{
    private readonly ApplicationDbContext _db;
    private readonly ILogger<RatedItemService> _logger;

    public RatedItemService(ApplicationDbContext db, ILogger<RatedItemService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<RatedItemsResponseDto> GetAsync(
        RatedItemsQueryDto query,
        Guid userId,
        CancellationToken ct = default
    )
    {
        var groupId = query.GroupId;
        if (groupId is not null && !await _db.IsGroupMemberAsync(groupId.Value, userId, ct))
        {
            _logger.LogWarning(
                "User {UserId} requested the ratings of group {GroupId} without being a member",
                userId,
                groupId
            );
            throw new ForbiddenException("You are not part of the group");
        }

        var sessions = _db.WatchSessions.VisibleTo(userId).Where(ws => ws.Ratings.Any());
        var seriesRatings = _db
            .MediaRatings.VisibleTo(userId)
            .Where(r => r.Media.MediaType == MediaType.TvSeries);

        if (groupId is not null)
        {
            sessions = sessions.Where(ws => ws.GroupId == groupId);
            // Series ratings belong to people, not groups: show those of the group's members.
            seriesRatings = seriesRatings.Where(r =>
                r.User.UserGroups.Any(ug => ug.GroupId == groupId)
            );
        }

        // Both sources are reduced to the same shape so the database can sort and page them
        // together. Id is the watch session for movies and episodes, the media for series.
        var items = sessions
            .Select(ws => new
            {
                ws.Id,
                ws.Media.MediaType,
                RatedAt = ws.Ratings.Max(r => r.UpdatedAt),
                Average = ws.Ratings.Average(r => (double)r.RatingValue),
            })
            .Concat(
                _db.TvSeries.Where(s => seriesRatings.Any(r => r.MediaId == s.Id))
                    .Select(s => new
                    {
                        s.Id,
                        s.MediaType,
                        RatedAt = seriesRatings
                            .Where(r => r.MediaId == s.Id)
                            .Max(r => r.UpdatedAt),
                        Average = seriesRatings
                            .Where(r => r.MediaId == s.Id)
                            .Average(r => (double)r.RatingValue),
                    })
            );

        if (query.MediaType is not null)
            items = items.Where(i => i.MediaType == query.MediaType);

        var totalCount = await items.CountAsync(ct);

        var sorted = query.Sort switch
        {
            RatedItemSort.Highest => items
                .OrderByDescending(i => i.Average)
                .ThenByDescending(i => i.RatedAt),
            RatedItemSort.Lowest => items
                .OrderBy(i => i.Average)
                .ThenByDescending(i => i.RatedAt),
            _ => items.OrderByDescending(i => i.RatedAt),
        };

        var page = await sorted
            .ThenBy(i => i.Id)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(ct);

        var ids = page.Select(i => i.Id).ToList();
        var details = await LoadSessionsAsync(ids, ct);
        foreach (var (id, item) in await LoadSeriesAsync(ids, seriesRatings, ct))
            details[id] = item;

        var result = new List<RatedItemDto>();
        foreach (var row in page)
        {
            // Missing only if it was deleted between the two queries.
            if (!details.TryGetValue(row.Id, out var item))
                continue;

            item.RatedAt = row.RatedAt;
            item.AverageRating = Math.Round(row.Average, 2);
            result.Add(item);
        }

        return new RatedItemsResponseDto
        {
            Items = result,
            TotalCount = totalCount,
            Page = query.Page,
            PageSize = query.PageSize,
        };
    }

    private async Task<Dictionary<Guid, RatedItemDto>> LoadSessionsAsync(
        List<Guid> sessionIds,
        CancellationToken ct
    )
    {
        var items = await _db
            .WatchSessions.Where(ws => sessionIds.Contains(ws.Id))
            .Select(ws => new RatedItemDto
            {
                MediaType = ws.Media.MediaType,
                WatchSessionId = ws.Id,
                MediaId = ws.MediaId,
                TmdbId = ws.Media.TmdbId,
                Title = ws.Media.Title,
                PosterUrl = ws.Media.PosterUrl,
                Ratings = ws
                    .Ratings.OrderBy(r => r.CreatedAt)
                    .Select(r => new RatingResponseDto
                    {
                        Id = r.Id,
                        UserId = r.UserId,
                        Username = r.User.Username,
                        RatingValue = r.RatingValue,
                        Review = r.Review,
                        CreatedAt = r.CreatedAt,
                        UpdatedAt = r.UpdatedAt,
                    })
                    .ToList(),
            })
            .ToListAsync(ct);

        var episodeIds = items
            .Where(i => i.MediaType == MediaType.TvEpisode)
            .Select(i => i.MediaId)
            .Distinct()
            .ToList();

        if (episodeIds.Count > 0)
        {
            var episodes = await _db
                .TvEpisodes.Where(e => episodeIds.Contains(e.Id))
                .Select(e => new
                {
                    e.Id,
                    e.SeasonNumber,
                    e.EpisodeNumber,
                    SeriesTitle = e.Season.Series.Title,
                    SeriesPosterUrl = e.Season.Series.PosterUrl,
                })
                .ToDictionaryAsync(e => e.Id, ct);

            foreach (var item in items)
            {
                if (!episodes.TryGetValue(item.MediaId, out var episode))
                    continue;

                item.SeriesTitle = episode.SeriesTitle;
                item.SeasonNumber = episode.SeasonNumber;
                item.EpisodeNumber = episode.EpisodeNumber;
                // Episode stills are landscape; the list shows portrait posters.
                item.PosterUrl = episode.SeriesPosterUrl ?? item.PosterUrl;
            }
        }

        return items.ToDictionary(i => i.WatchSessionId!.Value);
    }

    private async Task<Dictionary<Guid, RatedItemDto>> LoadSeriesAsync(
        List<Guid> seriesIds,
        IQueryable<MediaRating> visibleRatings,
        CancellationToken ct
    )
    {
        var rows = await visibleRatings
            .Where(r => seriesIds.Contains(r.MediaId))
            .OrderBy(r => r.CreatedAt)
            .Select(r => new
            {
                r.MediaId,
                r.Media.TmdbId,
                r.Media.Title,
                r.Media.PosterUrl,
                Rating = new RatingResponseDto
                {
                    Id = r.Id,
                    UserId = r.UserId,
                    Username = r.User.Username,
                    RatingValue = r.RatingValue,
                    Review = r.Review,
                    CreatedAt = r.CreatedAt,
                    UpdatedAt = r.UpdatedAt,
                },
            })
            .ToListAsync(ct);

        return rows.GroupBy(r => r.MediaId)
            .ToDictionary(
                g => g.Key,
                g => new RatedItemDto
                {
                    MediaType = MediaType.TvSeries,
                    MediaId = g.Key,
                    TmdbId = g.First().TmdbId,
                    Title = g.First().Title,
                    PosterUrl = g.First().PosterUrl,
                    Ratings = g.Select(r => r.Rating).ToList(),
                }
            );
    }
}
