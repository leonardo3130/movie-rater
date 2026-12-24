namespace MovieRaterApi.Data.Entities;

/// <summary>
/// A user's overall rating of a title, independent of any watch session.
/// Only TV series are rated this way today; movies and episodes are rated per session.
/// </summary>
public class MediaRating
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public Guid MediaId { get; set; }
    public int RatingValue { get; set; }
    public string? Review { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public User User { get; set; } = null!;
    public Media Media { get; set; } = null!;
}
