using System.Text.Json.Serialization;

namespace MovieRaterApi.Data.Entities;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum GroupRole
{
    Member,
    Owner,
}

public class UserGroup
{
    public Guid Id { get; set; }

    public Guid UserId { get; set; }
    public Guid GroupId { get; set; }
    public GroupRole Role { get; set; }

    public User User { get; set; } = null!;
    public Group Group { get; set; } = null!;
}
