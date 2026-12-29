namespace MovieRaterApi.Features.Ratings.DTOs;

public class UpsertSeriesRatingRequestDto
{
    /// <summary>The group the rating is for; null for a personal rating.</summary>
    public Guid? GroupId { get; set; }
    public double RatingValue { get; set; }
    public string? Review { get; set; }
}

public class SeriesRatingsResponseDto
{
    public int SeriesTmdbId { get; set; }

    /// <summary>
    /// One entry per group with ratings the user can see, plus their personal rating if any.
    /// The most recently rated comes first.
    /// </summary>
    public List<SeriesGroupRatingsDto> Groups { get; set; } = [];
}

public class SeriesGroupRatingsDto
{
    /// <summary>Null for the user's personal rating.</summary>
    public Guid? GroupId { get; set; }
    public string? GroupName { get; set; }
    public double AverageRating { get; set; }
    public RatingResponseDto? MyRating { get; set; }

    /// <summary>All ratings in the group, the user's own included.</summary>
    public List<RatingResponseDto> Ratings { get; set; } = [];
}
