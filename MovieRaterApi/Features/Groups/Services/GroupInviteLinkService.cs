using System.Buffers.Text;
using System.Security.Cryptography;
using Microsoft.EntityFrameworkCore;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Groups.DTOs;
using MovieRaterApi.Features.Groups.Interfaces;
using MovieRaterApi.Features.Shared.Authorization;
using MovieRaterApi.Features.Shared.Persistence;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Features.Groups.Services;

public class GroupInviteLinkService : IGroupInviteLinkService
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromDays(7);

    private readonly ApplicationDbContext _db;
    private readonly ILogger<GroupInviteLinkService> _logger;

    public GroupInviteLinkService(ApplicationDbContext db, ILogger<GroupInviteLinkService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<InviteLinkDto?> GetAsync(Guid userId, Guid groupId)
    {
        await _db.GetMembershipAsync(groupId, userId, _logger);

        var link = await _db.GroupInviteLinks.FirstOrDefaultAsync(l => l.GroupId == groupId);
        return link is null || link.ExpiresAt <= DateTime.UtcNow ? null : ToDto(link);
    }

    public async Task<InviteLinkDto> CreateAsync(Guid userId, Guid groupId, bool regenerate)
    {
        InviteLinkDto result = null!;
        await _db.RetryOnConcurrentInsertAsync(
            async () => result = await CreateOnceAsync(userId, groupId, regenerate),
            _logger
        );
        return result;
    }

    private async Task<InviteLinkDto> CreateOnceAsync(Guid userId, Guid groupId, bool regenerate)
    {
        var membership = await _db.GetMembershipAsync(groupId, userId, _logger);

        var now = DateTime.UtcNow;
        var link = await _db.GroupInviteLinks.FirstOrDefaultAsync(l => l.GroupId == groupId);
        if (link is not null && link.ExpiresAt > now)
        {
            if (!regenerate)
                return ToDto(link);
            if (membership.Role != GroupRole.Owner)
                throw new ForbiddenException("Only the group owner can replace the invite link.");
        }

        if (link is null)
        {
            link = new GroupInviteLink { Id = Guid.NewGuid(), GroupId = groupId };
            _db.GroupInviteLinks.Add(link);
        }

        link.Token = Base64Url.EncodeToString(RandomNumberGenerator.GetBytes(32));
        link.CreatedByUserId = userId;
        link.CreatedAt = now;
        link.ExpiresAt = now.Add(Lifetime);
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Invite link of group {GroupId} created by {UserId}",
            groupId,
            userId
        );
        return ToDto(link);
    }

    public async Task DisableAsync(Guid userId, Guid groupId)
    {
        await _db.GetOwnerMembershipAsync(groupId, userId, _logger);

        var link = await _db.GroupInviteLinks.FirstOrDefaultAsync(l => l.GroupId == groupId);
        if (link is null)
            return;

        _db.GroupInviteLinks.Remove(link);
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Invite link of group {GroupId} disabled by {UserId}",
            groupId,
            userId
        );
    }

    public async Task<InviteLinkPreviewDto> PreviewAsync(Guid? userId, string token)
    {
        var now = DateTime.UtcNow;
        return await _db
                .GroupInviteLinks.Where(l => l.Token == token && l.ExpiresAt > now)
                .Select(l => new InviteLinkPreviewDto
                {
                    GroupName = l.Group.Name,
                    InviterUsername = l.CreatedByUser.Username,
                    MemberCount = l.Group.UserGroups.Count(),
                    JoinedGroupId = l.Group.UserGroups.Any(ug => ug.UserId == userId)
                        ? l.GroupId
                        : null,
                })
                .FirstOrDefaultAsync() ?? throw InvalidLink();
    }

    public async Task<JoinGroupResponseDto> JoinAsync(Guid userId, string token)
    {
        var groupId = Guid.Empty;
        await _db.RetryOnConcurrentInsertAsync(
            async () => groupId = await JoinOnceAsync(userId, token),
            _logger
        );
        return new JoinGroupResponseDto { GroupId = groupId };
    }

    private async Task<Guid> JoinOnceAsync(Guid userId, string token)
    {
        var now = DateTime.UtcNow;
        var link =
            await _db.GroupInviteLinks.FirstOrDefaultAsync(l =>
                l.Token == token && l.ExpiresAt > now
            ) ?? throw InvalidLink();

        if (await _db.IsGroupMemberAsync(link.GroupId, userId))
            return link.GroupId;

        _db.UserGroups.Add(
            new UserGroup
            {
                Id = Guid.NewGuid(),
                GroupId = link.GroupId,
                UserId = userId,
                Role = GroupRole.Member,
            }
        );

        // Invited by username too: that invitation has served its purpose.
        var invitations = await _db
            .Invitations.OpenAt(now)
            .Where(i =>
                i.GroupId == link.GroupId
                && _db.Users.Any(u => u.Id == userId && u.Email == i.InviteeEmail)
            )
            .ToListAsync();
        foreach (var invitation in invitations)
        {
            invitation.Status = InvitationStatus.Accepted;
            invitation.AcceptedByUserId = userId;
        }
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "User {UserId} joined group {GroupId} through its invite link",
            userId,
            link.GroupId
        );
        return link.GroupId;
    }

    private static NotFoundException InvalidLink() =>
        new("This invite link is not valid or has expired.");

    private static InviteLinkDto ToDto(GroupInviteLink link) =>
        new() { Token = link.Token, ExpiresAt = link.ExpiresAt };
}
