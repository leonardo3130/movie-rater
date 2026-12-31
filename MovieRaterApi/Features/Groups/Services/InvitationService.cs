using Microsoft.EntityFrameworkCore;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Groups.DTOs;
using MovieRaterApi.Features.Groups.Interfaces;
using MovieRaterApi.Features.Shared.Authorization;
using MovieRaterApi.Features.Shared.Persistence;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Features.Groups.Services;

public class InvitationService : IInvitationService
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromDays(7);

    private readonly ApplicationDbContext _db;
    private readonly ILogger<InvitationService> _logger;

    public InvitationService(ApplicationDbContext db, ILogger<InvitationService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<InvitationResponseDto> InviteAsync(
        Guid inviterUserId,
        InvitationRequestDto request
    )
    {
        // Only members may invite; otherwise anyone who learned a group id could invite a
        // second account of their own and read the group's data.
        await _db.GetMembershipAsync(request.GroupId, inviterUserId, _logger);

        var username = request.InviteeUsername.Trim().ToLower();
        var invitee = await _db.Users.FirstOrDefaultAsync(u => u.Username.ToLower() == username);
        if (invitee is null)
            throw new NotFoundException("No user found with this username.");

        if (invitee.Id == inviterUserId)
            throw new BadRequestException("You cannot invite yourself.");

        if (await _db.IsGroupMemberAsync(request.GroupId, invitee.Id))
            throw new ConflictException("Invited user is already in the group");

        var now = DateTime.UtcNow;
        var pending = await _db
            .Invitations.Where(i =>
                i.GroupId == request.GroupId
                && i.InviteeEmail == invitee.Email
                && i.Status == InvitationStatus.Pending
            )
            .ToListAsync();
        if (pending.Any(i => i.ExpiresAt > now))
            throw new ConflictException("A pending invitation already exists for this user.");

        foreach (var expired in pending)
            expired.Status = InvitationStatus.Expired;

        var invitation = new Invitation
        {
            Id = Guid.NewGuid(),
            GroupId = request.GroupId,
            InviterUserId = inviterUserId,
            InviteeEmail = invitee.Email,
            Status = InvitationStatus.Pending,
            ExpiresAt = now.Add(Lifetime),
            CreatedAt = now,
        };
        _db.Invitations.Add(invitation);
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Invitation {InvitationId} created by {InviterUserId} for user {InviteeUserId} to join {GroupId}",
            invitation.Id,
            inviterUserId,
            invitee.Id,
            request.GroupId
        );

        return new InvitationResponseDto
        {
            InvitationId = invitation.Id,
            ExpiresAt = invitation.ExpiresAt,
        };
    }

    public async Task<List<ReceivedInvitationDto>> GetReceivedAsync(Guid userId)
    {
        var received =
            from invitation in _db.Invitations.OpenAt(DateTime.UtcNow)
            join user in _db.Users on invitation.InviteeEmail equals user.Email
            // Leaves out the groups deleted in the meantime.
            join grp in _db.Groups on invitation.GroupId equals grp.Id
            where user.Id == userId && !grp.UserGroups.Any(ug => ug.UserId == userId)
            orderby invitation.CreatedAt descending
            select new ReceivedInvitationDto
            {
                Id = invitation.Id,
                GroupId = grp.Id,
                GroupName = grp.Name,
                InviterUsername = invitation.InviterUser.Username,
                MemberCount = grp.UserGroups.Count(),
                ExpiresAt = invitation.ExpiresAt,
            };

        return await received.ToListAsync();
    }

    public async Task<JoinGroupResponseDto> AcceptAsync(Guid userId, Guid invitationId)
    {
        var groupId = Guid.Empty;
        await _db.RetryOnConcurrentInsertAsync(
            async () => groupId = await AcceptOnceAsync(userId, invitationId),
            _logger
        );
        return new JoinGroupResponseDto { GroupId = groupId };
    }

    private async Task<Guid> AcceptOnceAsync(Guid userId, Guid invitationId)
    {
        var invitation = await FindReceivedAsync(userId, invitationId);
        var isMember = await _db.IsGroupMemberAsync(invitation.GroupId, userId);

        // A second click, or having joined through the link meanwhile, is not an error.
        if (isMember && invitation.Status == InvitationStatus.Accepted)
            return invitation.GroupId;

        await EnsureOpenAsync(invitation);

        if (!await _db.Groups.AnyAsync(g => g.Id == invitation.GroupId))
            throw new NotFoundException("This group no longer exists.");

        invitation.Status = InvitationStatus.Accepted;
        invitation.AcceptedByUserId = userId;
        if (!isMember)
        {
            _db.UserGroups.Add(
                new UserGroup
                {
                    Id = Guid.NewGuid(),
                    GroupId = invitation.GroupId,
                    UserId = userId,
                    Role = GroupRole.Member,
                }
            );
        }
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Invitation {InvitationId} accepted by {UserId}, added into group {GroupId}",
            invitation.Id,
            userId,
            invitation.GroupId
        );
        return invitation.GroupId;
    }

    public async Task DeclineAsync(Guid userId, Guid invitationId)
    {
        var invitation = await FindReceivedAsync(userId, invitationId);
        await EnsureOpenAsync(invitation);

        invitation.Status = InvitationStatus.Declined;
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Invitation {InvitationId} declined by {UserId}",
            invitationId,
            userId
        );
    }

    public async Task CancelAsync(Guid userId, Guid invitationId)
    {
        var invitation = await _db.Invitations.FirstOrDefaultAsync(i => i.Id == invitationId);
        if (invitation is null)
            throw new NotFoundException("Invitation not found.");

        var membership = await _db.UserGroups.FirstOrDefaultAsync(ug =>
            ug.GroupId == invitation.GroupId && ug.UserId == userId
        );
        if (membership is null)
            throw new NotFoundException("Invitation not found.");

        if (invitation.InviterUserId != userId && membership.Role != GroupRole.Owner)
            throw new ForbiddenException(
                "Only the group owner or whoever sent the invitation can cancel it."
            );

        await EnsureOpenAsync(invitation);

        invitation.Status = InvitationStatus.Revoked;
        await _db.SaveChangesAsync();

        _logger.LogInformation(
            "Invitation {InvitationId} cancelled by {UserId}",
            invitationId,
            userId
        );
    }

    /// <summary>Someone else's invitation gets the same answer as a missing one.</summary>
    private async Task<Invitation> FindReceivedAsync(Guid userId, Guid invitationId)
    {
        var invitation = await _db.Invitations.FirstOrDefaultAsync(i =>
            i.Id == invitationId && _db.Users.Any(u => u.Id == userId && u.Email == i.InviteeEmail)
        );
        if (invitation is null)
        {
            _logger.LogWarning(
                "Invitation {InvitationId} not found or not addressed to user {UserId}",
                invitationId,
                userId
            );
            throw new NotFoundException("Invitation not found.");
        }

        return invitation;
    }

    private async Task EnsureOpenAsync(Invitation invitation)
    {
        if (invitation.Status != InvitationStatus.Pending)
            throw new ConflictException(
                $"This invitation is already {invitation.Status.ToString().ToLower()}."
            );

        if (invitation.ExpiresAt <= DateTime.UtcNow)
        {
            invitation.Status = InvitationStatus.Expired;
            await _db.SaveChangesAsync();
            throw new ConflictException("Invitation has expired.");
        }
    }
}
