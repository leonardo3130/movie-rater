using MovieRaterApi.Features.Ratings.DTOs;

namespace MovieRaterApi.Features.Ratings.Interfaces;

public interface ISeriesRatingService
{
    Task<SeriesRatingsResponseDto> GetAsync(
        int seriesTmdbId,
        Guid userId,
        CancellationToken ct = default
    );

    Task<RatingResponseDto> UpsertAsync(
        int seriesTmdbId,
        UpsertSeriesRatingRequestDto request,
        Guid userId,
        CancellationToken ct = default
    );

    Task DeleteAsync(
        int seriesTmdbId,
        Guid? groupId,
        Guid userId,
        CancellationToken ct = default
    );
}
