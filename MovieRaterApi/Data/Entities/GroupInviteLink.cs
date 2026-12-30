namespace MovieRaterApi.Data.Entities;

/// <summary>
/// The link that lets anyone who has it join a group. A group has at most one. The token is
/// stored as is, because members can open the link again to share it.
/// </summary>
public class GroupInviteLink
{
    public Guid Id { get; set; }
    public Guid GroupId { get; set; }
    public string Token { get; set; } = string.Empty;
    public Guid CreatedByUserId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime ExpiresAt { get; set; }

    public Group Group { get; set; } = null!;
    public User CreatedByUser { get; set; } = null!;
}
