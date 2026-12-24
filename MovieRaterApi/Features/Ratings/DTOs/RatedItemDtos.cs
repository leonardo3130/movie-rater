using System.Text.Json.Serialization;
using MovieRaterApi.Data.Entities;

namespace MovieRaterApi.Features.Ratings.DTOs;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum RatedItemSort
{
    Recent = 0,
    Highest = 1,
    Lowest = 2,
}

public class RatedItemsQueryDto
{
    /// <summary>Movie, TvEpisode or TvSeries; all of them when omitted.</summary>
    public MediaType? MediaType { get; set; }
    public Guid? GroupId { get; set; }
    public RatedItemSort Sort { get; set; } = RatedItemSort.Recent;
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

/// <summary>A rated watch session (movie or episode) or a series rated as a whole in a group.</summary>
public class RatedItemDto
{
    public MediaType MediaType { get; set; }

    /// <summary>Null for series, which are rated without a session.</summary>
    public Guid? WatchSessionId { get; set; }
    public Guid MediaId { get; set; }

    /// <summary>Null for personal sessions and personal series ratings.</summary>
    public Guid? GroupId { get; set; }
    public string? GroupName { get; set; }
    public int TmdbId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? PosterUrl { get; set; }
    public string? SeriesTitle { get; set; }
    public int? SeasonNumber { get; set; }
    public int? EpisodeNumber { get; set; }

    /// <summary>When the item was last rated or its rating edited.</summary>
    public DateTime RatedAt { get; set; }
    public double AverageRating { get; set; }
    public List<RatingResponseDto> Ratings { get; set; } = [];
}

public class RatedItemsResponseDto
{
    public List<RatedItemDto> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
}
