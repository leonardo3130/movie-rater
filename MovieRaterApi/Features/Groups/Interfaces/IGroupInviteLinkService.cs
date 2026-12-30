using MovieRaterApi.Features.Groups.DTOs;

namespace MovieRaterApi.Features.Groups.Interfaces;

public interface IGroupInviteLinkService
{
    /// <summary>The link of the group, or null when there is none that still works.</summary>
    Task<InviteLinkDto?> GetAsync(Guid userId, Guid groupId);
    Task<InviteLinkDto> CreateAsync(Guid userId, Guid groupId, bool regenerate);
    Task DisableAsync(Guid userId, Guid groupId);

    /// <param name="userId">Null when the visitor is not signed in.</param>
    Task<InviteLinkPreviewDto> PreviewAsync(Guid? userId, string token);
    Task<JoinGroupResponseDto> JoinAsync(Guid userId, string token);
}
