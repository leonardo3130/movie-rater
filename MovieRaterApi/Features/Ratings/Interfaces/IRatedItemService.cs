using MovieRaterApi.Features.Ratings.DTOs;

namespace MovieRaterApi.Features.Ratings.Interfaces;

public interface IRatedItemService
{
    Task<RatedItemsResponseDto> GetAsync(
        RatedItemsQueryDto query,
        Guid userId,
        CancellationToken ct = default
    );
}
