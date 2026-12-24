using Microsoft.EntityFrameworkCore;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Ratings.DTOs;
using MovieRaterApi.Features.Ratings.Interfaces;
using MovieRaterApi.Features.Shared.Authorization;
using MovieRaterApi.Infrastructure.Exceptions;
using Npgsql;

namespace MovieRaterApi.Features.Ratings.Services;

public class SeriesRatingService : ISeriesRatingService
{
    private readonly ApplicationDbContext _db;
    private readonly ILogger<SeriesRatingService> _logger;

    public SeriesRatingService(ApplicationDbContext db, ILogger<SeriesRatingService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<SeriesRatingsResponseDto> GetAsync(
        int seriesTmdbId,
        Guid userId,
        CancellationToken ct = default
    )
    {
        var seriesId = await GetSeriesIdAsync(seriesTmdbId, ct);

        var ratings = await _db
            .MediaRatings.VisibleTo(userId)
            .Where(r => r.MediaId == seriesId)
            .OrderBy(r => r.CreatedAt)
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
            .ToListAsync(ct);

        return new SeriesRatingsResponseDto
        {
            SeriesTmdbId = seriesTmdbId,
            AverageRating =
                ratings.Count > 0 ? Math.Round(ratings.Average(r => r.RatingValue), 2) : null,
            MyRating = ratings.FirstOrDefault(r => r.UserId == userId),
            Ratings = ratings,
        };
    }

    public async Task<RatingResponseDto> UpsertAsync(
        int seriesTmdbId,
        UpsertSeriesRatingRequestDto request,
        Guid userId,
        CancellationToken ct = default
    )
    {
        var seriesId = await GetSeriesIdAsync(seriesTmdbId, ct);
        var rating = await FindOwnRatingAsync(seriesId, userId, ct);

        if (rating is null)
        {
            var now = DateTime.UtcNow;
            rating = new MediaRating
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                MediaId = seriesId,
                RatingValue = request.RatingValue,
                Review = request.Review,
                CreatedAt = now,
                UpdatedAt = now,
            };
            _db.MediaRatings.Add(rating);

            try
            {
                await _db.SaveChangesAsync(ct);
            }
            catch (DbUpdateException ex)
                when (ex.InnerException
                        is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation }
                )
            {
                // A concurrent request created the rating first: apply this one as an update.
                _db.Entry(rating).State = EntityState.Detached;
                rating =
                    await FindOwnRatingAsync(seriesId, userId, ct)
                    ?? throw new ConflictException("The rating was changed by another request.");
                await ApplyUpdateAsync(rating, request, ct);
            }
        }
        else
        {
            await ApplyUpdateAsync(rating, request, ct);
        }

        _logger.LogInformation(
            "User {UserId} rated series {SeriesId} with {RatingValue}",
            userId,
            seriesId,
            rating.RatingValue
        );

        var username = await _db
            .Users.Where(u => u.Id == userId)
            .Select(u => u.Username)
            .FirstAsync(ct);

        return new RatingResponseDto
        {
            Id = rating.Id,
            UserId = userId,
            Username = username,
            RatingValue = rating.RatingValue,
            Review = rating.Review,
            CreatedAt = rating.CreatedAt,
            UpdatedAt = rating.UpdatedAt,
        };
    }

    public async Task DeleteAsync(int seriesTmdbId, Guid userId, CancellationToken ct = default)
    {
        var seriesId = await GetSeriesIdAsync(seriesTmdbId, ct);
        var rating =
            await FindOwnRatingAsync(seriesId, userId, ct)
            ?? throw new NotFoundException("Rating not found.");

        _db.MediaRatings.Remove(rating);
        await _db.SaveChangesAsync(ct);

        _logger.LogInformation(
            "User {UserId} removed their rating of series {SeriesId}",
            userId,
            seriesId
        );
    }

    private async Task<Guid> GetSeriesIdAsync(int seriesTmdbId, CancellationToken ct)
    {
        var seriesId = await _db
            .TvSeries.Where(s => s.TmdbId == seriesTmdbId)
            .Select(s => (Guid?)s.Id)
            .FirstOrDefaultAsync(ct);

        return seriesId
            ?? throw new NotFoundException(
                "TV series not found. Fetch the series details first."
            );
    }

    private Task<MediaRating?> FindOwnRatingAsync(
        Guid seriesId,
        Guid userId,
        CancellationToken ct
    ) =>
        _db.MediaRatings.FirstOrDefaultAsync(
            r => r.MediaId == seriesId && r.UserId == userId,
            ct
        );

    private async Task ApplyUpdateAsync(
        MediaRating rating,
        UpsertSeriesRatingRequestDto request,
        CancellationToken ct
    )
    {
        rating.RatingValue = request.RatingValue;
        rating.Review = request.Review;
        rating.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
    }
}
