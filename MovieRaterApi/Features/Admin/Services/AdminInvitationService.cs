using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using MovieRaterApi.Data;
using MovieRaterApi.Features.Admin.Interfaces;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Features.Admin.Services;

public class AdminInvitationService : IAdminInvitationService
{
    private readonly ApplicationDbContext _db;
    private readonly IMemoryCache _cache;
    private readonly ILogger<AdminInvitationService> _logger;

    public AdminInvitationService(
        ApplicationDbContext db,
        IMemoryCache cache,
        ILogger<AdminInvitationService> logger
    )
    {
        _db = db;
        _cache = cache;
        _logger = logger;
    }

    public async Task DeleteAsync(Guid adminUserId, Guid invitationId)
    {
        var invitation = await _db.Invitations.FirstOrDefaultAsync(i => i.Id == invitationId);
        if (invitation is null)
            throw new NotFoundException("Invitation not found.");

        _db.Invitations.Remove(invitation);
        await _db.SaveChangesAsync();

        // The overview counts invitations.
        _cache.Remove(AdminStatsService.OverviewCacheKey);

        _logger.LogInformation(
            "Admin {AdminUserId} deleted invitation {InvitationId} (status={Status}) of group {GroupId}",
            adminUserId,
            invitationId,
            invitation.Status,
            invitation.GroupId
        );
    }
}
