using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Authentication.DTOs;

namespace MovieRaterApi.Features.Groups.DTOs;

public class CreateGroupRequest
{
    public string GroupName { get; set; } = String.Empty;
}

public class GroupMemberDto : UserResponseDto
{
    public GroupRole Role { get; set; }
}

public class GroupDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = String.Empty;
    public DateTime CreatedAt { get; set; }
    public int WatchSessionCount { get; set; }

    public ICollection<GroupMemberDto> Users { get; set; } = new List<GroupMemberDto>();
    public ICollection<PendingInvitationDto> PendingInvitations { get; set; } =
        new List<PendingInvitationDto>();
}

/// <summary>An invitation as the members of the group see it.</summary>
public class PendingInvitationDto
{
    public Guid Id { get; set; }
    public string InviteeUsername { get; set; } = string.Empty;
    public Guid InviterUserId { get; set; }
    public string InviterUsername { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
}

/// <summary>An invitation as the invited person sees it.</summary>
public class ReceivedInvitationDto
{
    public Guid Id { get; set; }
    public Guid GroupId { get; set; }
    public string GroupName { get; set; } = string.Empty;
    public string InviterUsername { get; set; } = string.Empty;
    public int MemberCount { get; set; }
    public DateTime ExpiresAt { get; set; }
}

public class InvitationRequestDto
{
    public Guid GroupId { get; set; }
    public string InviteeUsername { get; set; } = string.Empty;
}

public class InvitationResponseDto
{
    public Guid InvitationId { get; set; }
    public DateTime ExpiresAt { get; set; }
}

public class JoinGroupResponseDto
{
    public Guid GroupId { get; set; }
}

public class TransferOwnershipRequestDto
{
    public Guid UserId { get; set; }
}

public class CreateInviteLinkRequestDto
{
    /// <summary>Replaces a link that still works, so the old one stops working.</summary>
    public bool Regenerate { get; set; }
}

public class InviteLinkDto
{
    public string Token { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
}

public class InviteLinkTokenRequestDto
{
    public string Token { get; set; } = string.Empty;
}

/// <summary>What anyone holding the link can see, even without an account.</summary>
public class InviteLinkPreviewDto
{
    public string GroupName { get; set; } = string.Empty;
    public string InviterUsername { get; set; } = string.Empty;
    public int MemberCount { get; set; }

    /// <summary>Set only when the caller already belongs to the group.</summary>
    public Guid? JoinedGroupId { get; set; }
}
