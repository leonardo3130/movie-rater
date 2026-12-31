namespace MovieRaterApi.Features.Admin.Interfaces;

public interface IAdminInvitationService
{
    /// <summary>Deletes the invitation for good. Whoever accepted it stays in the group.</summary>
    Task DeleteAsync(Guid adminUserId, Guid invitationId);
}
