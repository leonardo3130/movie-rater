using MovieRaterApi.Features.Groups.DTOs;

namespace MovieRaterApi.Features.Groups.Interfaces;

public interface IInvitationService
{
    Task<InvitationResponseDto> InviteAsync(Guid inviterUserId, InvitationRequestDto request);
    Task<List<ReceivedInvitationDto>> GetReceivedAsync(Guid userId);
    Task<JoinGroupResponseDto> AcceptAsync(Guid userId, Guid invitationId);
    Task DeclineAsync(Guid userId, Guid invitationId);
    Task CancelAsync(Guid userId, Guid invitationId);
}
