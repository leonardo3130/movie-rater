using Microsoft.EntityFrameworkCore;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Authentication.Infrastructure;
using MovieRaterApi.Features.Groups.DTOs;
using MovieRaterApi.Features.Groups.Interfaces;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Features.Groups.Services;

public class GroupService : IGroupService
{
    private readonly ApplicationDbContext _db;
    private readonly ICurrentUser _currentUser;
    private readonly ILogger<GroupService> _logger;

    public GroupService(
        ApplicationDbContext db,
        ILogger<GroupService> logger,
        ICurrentUser currentUser
    )
    {
        _db = db;
        _currentUser = currentUser;
        _logger = logger;
    }

    public async Task<GroupDto> CreateGroup(CreateGroupRequest request)
    {
        var userId = _currentUser.UserId;
        var group = new Group
        {
            Id = Guid.NewGuid(),
            Name = request.GroupName.Trim(),
            CreatedAt = DateTime.UtcNow,
        };

        _db.Groups.Add(group);
        _db.UserGroups.Add(
            new UserGroup
            {
                Id = Guid.NewGuid(),
                GroupId = group.Id,
                UserId = userId,
                Role = GroupRole.Owner,
            }
        );
        await _db.SaveChangesAsync();

        _logger.LogInformation("Group {GroupId} created by user {UserId}", group.Id, userId);

        return await GetGroup(group.Id);
    }

    public async Task<GroupDto> ChangeGroupName(Guid groupId, string newName)
    {
        var userId = _currentUser.UserId;
        await _db.GetOwnerMembershipAsync(groupId, userId, _logger);

        var group = await _db.Groups.FirstAsync(g => g.Id == groupId);
        group.Name = newName.Trim();
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Group {GroupId} renamed to {NewName} by user {UserId}",
            groupId,
            group.Name,
            userId
        );

        return await GetGroup(groupId);
    }

    public async Task DeleteGroup(Guid groupId)
    {
        var userId = _currentUser.UserId;
        await _db.GetOwnerMembershipAsync(groupId, userId, _logger);

        // The database refuses to delete a group that still has sessions or ratings. Removing
        // everything in one SaveChanges keeps it all or nothing.
        var sessions = await _db.WatchSessions.Where(ws => ws.GroupId == groupId).ToListAsync();
        var ratings = await _db.MediaRatings.Where(r => r.GroupId == groupId).ToListAsync();
        var group = await _db.Groups.FirstAsync(g => g.Id == groupId);

        await StopSharingListsAsync(groupId);
        await RevokeInvitationsAsync(_db.Invitations.Where(i => i.GroupId == groupId));
        _db.WatchSessions.RemoveRange(sessions);
        _db.MediaRatings.RemoveRange(ratings);
        _db.Groups.Remove(group);
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Group {GroupId} deleted by user {UserId} with {SessionCount} watch sessions and {RatingCount} series ratings",
            groupId,
            userId,
            sessions.Count,
            ratings.Count
        );
    }

    public async Task<ICollection<GroupDto>> GetGroups()
    {
        var userId = _currentUser.UserId;
        var groups = await LoadGroupsAsync(
            _db.Groups.Where(g => g.UserGroups.Any(ug => ug.UserId == userId))
        );

        _logger.LogInformation("Returning {GroupCount} groups successfully", groups.Count);

        return groups;
    }

    public async Task<GroupDto> GetGroup(Guid groupId)
    {
        await _db.GetMembershipAsync(groupId, _currentUser.UserId, _logger);
        return (await LoadGroupsAsync(_db.Groups.Where(g => g.Id == groupId))).Single();
    }

    public async Task LeaveGroup(Guid groupId)
    {
        var userId = _currentUser.UserId;
        var membership = await _db.GetMembershipAsync(groupId, userId, _logger);

        if (membership.Role == GroupRole.Owner)
        {
            var hasOthers = await _db.UserGroups.AnyAsync(ug =>
                ug.GroupId == groupId && ug.UserId != userId
            );
            throw new ConflictException(
                hasOthers
                    ? "Make someone else the owner before leaving the group."
                    : "You are the only member: delete the group instead."
            );
        }

        await StopSharingListsAsync(groupId, userId);
        _db.UserGroups.Remove(membership);
        await _db.SaveChangesAsync();

        _logger.LogInformation("User {UserId} left group {GroupId}", userId, groupId);
    }

    public async Task RemoveMember(Guid groupId, Guid memberUserId)
    {
        var userId = _currentUser.UserId;
        await _db.GetOwnerMembershipAsync(groupId, userId, _logger);

        if (memberUserId == userId)
            throw new BadRequestException("You cannot remove yourself.");

        var member = await FindMemberAsync(groupId, memberUserId);

        await StopSharingListsAsync(groupId, memberUserId);
        _db.UserGroups.Remove(member);

        // Otherwise the person could come back with the link, or through a second account
        // they had invited.
        var link = await _db.GroupInviteLinks.FirstOrDefaultAsync(l => l.GroupId == groupId);
        if (link is not null)
            _db.GroupInviteLinks.Remove(link);
        await RevokeInvitationsAsync(
            _db.Invitations.Where(i => i.GroupId == groupId && i.InviterUserId == memberUserId)
        );
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "User {MemberUserId} removed from group {GroupId} by {UserId}",
            memberUserId,
            groupId,
            userId
        );
    }

    public async Task TransferOwnership(Guid groupId, Guid newOwnerUserId)
    {
        var userId = _currentUser.UserId;
        var owner = await _db.GetOwnerMembershipAsync(groupId, userId, _logger);

        if (newOwnerUserId == userId)
            throw new BadRequestException("You already own this group.");

        var newOwner = await FindMemberAsync(groupId, newOwnerUserId);

        owner.Role = GroupRole.Member;
        newOwner.Role = GroupRole.Owner;
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Group {GroupId} ownership moved from {UserId} to {NewOwnerUserId}",
            groupId,
            userId,
            newOwnerUserId
        );
    }

    private async Task<UserGroup> FindMemberAsync(Guid groupId, Guid userId) =>
        await _db.UserGroups.FirstOrDefaultAsync(ug =>
            ug.GroupId == groupId && ug.UserId == userId
        ) ?? throw new NotFoundException("This person is not in the group.");

    /// <summary>
    /// Stops sharing lists with the group: those of one person, or all of them. A list left
    /// with no group goes back to private.
    /// </summary>
    private async Task StopSharingListsAsync(Guid groupId, Guid? listOwnerId = null)
    {
        var shares = await _db
            .MovieListGroups.Include(s => s.MovieList)
                .ThenInclude(l => l.SharedGroups)
            .Where(s =>
                s.GroupId == groupId
                && (listOwnerId == null || s.MovieList.OwnerUserId == listOwnerId)
            )
            .ToListAsync();

        foreach (var share in shares)
        {
            if (share.MovieList.SharedGroups.All(s => s.GroupId == groupId))
            {
                share.MovieList.IsPrivate = true;
                share.MovieList.CanGroupEdit = false;
            }
        }

        _db.MovieListGroups.RemoveRange(shares);
    }

    private static async Task RevokeInvitationsAsync(IQueryable<Invitation> invitations)
    {
        foreach (
            var invitation in await invitations
                .Where(i => i.Status == InvitationStatus.Pending)
                .ToListAsync()
        )
            invitation.Status = InvitationStatus.Revoked;
    }

    private async Task<List<GroupDto>> LoadGroupsAsync(IQueryable<Group> query)
    {
        var groups = await query
            .AsNoTracking()
            .OrderBy(g => g.CreatedAt)
            .Select(g => new GroupDto
            {
                Id = g.Id,
                Name = g.Name,
                CreatedAt = g.CreatedAt,
                WatchSessionCount = g.WatchSessions.Count(),
                Users = g
                    .UserGroups.OrderByDescending(ug => ug.Role == GroupRole.Owner)
                    .ThenBy(ug => ug.User.Username)
                    .Select(ug => new GroupMemberDto
                    {
                        Id = ug.UserId,
                        Username = ug.User.Username,
                        Email = ug.User.Email,
                        ProfilePictureUrl = ug.User.ProfilePictureUrl,
                        Role = ug.Role,
                    })
                    .ToList(),
            })
            .ToListAsync();

        var groupIds = groups.Select(g => g.Id).ToList();
        var pending = await _db
            .Invitations.OpenAt(DateTime.UtcNow)
            .Where(i => groupIds.Contains(i.GroupId))
            .Join(
                _db.Users,
                i => i.InviteeEmail,
                u => u.Email,
                (i, invitee) =>
                    new
                    {
                        i.GroupId,
                        i.CreatedAt,
                        Dto = new PendingInvitationDto
                        {
                            Id = i.Id,
                            InviteeUsername = invitee.Username,
                            InviterUserId = i.InviterUserId,
                            InviterUsername = i.InviterUser.Username,
                            ExpiresAt = i.ExpiresAt,
                        },
                    }
            )
            .OrderBy(x => x.CreatedAt)
            .ToListAsync();

        var pendingByGroup = pending.ToLookup(x => x.GroupId, x => x.Dto);
        foreach (var group in groups)
            group.PendingInvitations = pendingByGroup[group.Id].ToList();

        return groups;
    }
}
