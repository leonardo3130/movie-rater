namespace MovieRaterApi.Features.Ratings.DTOs;

public class UpsertSeriesRatingRequestDto
{
    public int RatingValue { get; set; }
    public string? Review { get; set; }
}

public class SeriesRatingsResponseDto
{
    public int SeriesTmdbId { get; set; }

    /// <summary>Average of the ratings the user can see; null when there are none.</summary>
    public double? AverageRating { get; set; }

    public RatingResponseDto? MyRating { get; set; }

    /// <summary>All ratings the user can see, their own included.</summary>
    public List<RatingResponseDto> Ratings { get; set; } = [];
}
