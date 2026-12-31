using Microsoft.EntityFrameworkCore;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Features.Groups.Services;

public static class GroupMembershipExtensions
{
    /// <summary>
    /// Returns the user's membership. Non-members get the same answer as a missing group, so
    /// group ids cannot be probed.
    /// </summary>
    public static async Task<UserGroup> GetMembershipAsync(
        this ApplicationDbContext db,
        Guid groupId,
        Guid userId,
        ILogger logger
    )
    {
        var membership = await db.UserGroups.FirstOrDefaultAsync(ug =>
            ug.GroupId == groupId && ug.UserId == userId
        );
        if (membership is null)
        {
            logger.LogWarning(
                "Group {GroupId} not found or user {UserId} is not a member",
                groupId,
                userId
            );
            throw new NotFoundException("Group not found");
        }

        return membership;
    }

    public static async Task<UserGroup> GetOwnerMembershipAsync(
        this ApplicationDbContext db,
        Guid groupId,
        Guid userId,
        ILogger logger
    )
    {
        var membership = await db.GetMembershipAsync(groupId, userId, logger);
        if (membership.Role != GroupRole.Owner)
        {
            logger.LogWarning(
                "User {UserId} is not the owner of group {GroupId}",
                userId,
                groupId
            );
            throw new ForbiddenException("Only the group owner can do this.");
        }

        return membership;
    }

    /// <summary>Invitations of the group that can still be accepted.</summary>
    public static IQueryable<Invitation> OpenAt(this IQueryable<Invitation> invitations, DateTime now) =>
        invitations.Where(i => i.Status == InvitationStatus.Pending && i.ExpiresAt > now);
}
