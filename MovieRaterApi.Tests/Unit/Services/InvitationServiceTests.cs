using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Groups.DTOs;
using MovieRaterApi.Features.Groups.Services;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Tests.Unit.Services;

public class InvitationServiceTests
{
    private readonly ApplicationDbContext _db = TestHelpers.CreateInMemoryDbContext();
    private readonly InvitationService _sut;
    private readonly Guid _groupId = Guid.NewGuid();
    private readonly Guid _ownerId;
    private readonly Guid _memberId;
    private readonly Guid _guestId;

    public InvitationServiceTests()
    {
        _sut = new InvitationService(_db, NullLogger<InvitationService>.Instance);
        _ownerId = AddUser("owner");
        _memberId = AddUser("member");
        _guestId = AddUser("guest");
        _db.Groups.Add(new Group { Id = _groupId, Name = "Group" });
        AddToGroup(_ownerId, GroupRole.Owner);
        AddToGroup(_memberId, GroupRole.Member);
        _db.SaveChanges();
    }

    private Guid AddUser(string name)
    {
        var id = Guid.NewGuid();
        _db.Users.Add(new User { Id = id, Username = name, Email = $"{name}@test.com" });
        return id;
    }

    private void AddToGroup(Guid userId, GroupRole role) =>
        _db.UserGroups.Add(
            new UserGroup { Id = Guid.NewGuid(), GroupId = _groupId, UserId = userId, Role = role }
        );

    private Invitation AddInvitation(
        InvitationStatus status = InvitationStatus.Pending,
        int expiresInDays = 1,
        Guid? inviterId = null,
        Guid? groupId = null
    )
    {
        var invitation = new Invitation
        {
            Id = Guid.NewGuid(),
            GroupId = groupId ?? _groupId,
            InviterUserId = inviterId ?? _ownerId,
            InviteeEmail = "guest@test.com",
            Status = status,
            ExpiresAt = DateTime.UtcNow.AddDays(expiresInDays),
        };
        _db.Invitations.Add(invitation);
        _db.SaveChanges();
        return invitation;
    }

    private Task<InvitationResponseDto> Invite(Guid inviterId, string username = "guest") =>
        _sut.InviteAsync(
            inviterId,
            new InvitationRequestDto { GroupId = _groupId, InviteeUsername = username }
        );

    [Fact]
    public async Task Invite_CreatesInvitation_AndAnyMemberCan()
    {
        var result = await Invite(_memberId, " GUEST ");

        var invitation = _db.Invitations.Single();
        invitation.Id.Should().Be(result.InvitationId);
        invitation.InviteeEmail.Should().Be("guest@test.com");
        invitation.InviterUserId.Should().Be(_memberId);
        invitation.Status.Should().Be(InvitationStatus.Pending);
        result.ExpiresAt.Should().BeAfter(DateTime.UtcNow.AddDays(6));
    }

    [Fact]
    public async Task Invite_RejectsUnknownSelfAndMembers()
    {
        await FluentActions
            .Awaiting(() => Invite(_ownerId, "nobody"))
            .Should()
            .ThrowAsync<NotFoundException>()
            .WithMessage("No user found with this username.");
        await FluentActions
            .Awaiting(() => Invite(_ownerId, "owner"))
            .Should()
            .ThrowAsync<BadRequestException>()
            .WithMessage("You cannot invite yourself.");
        await FluentActions
            .Awaiting(() => Invite(_ownerId, "member"))
            .Should()
            .ThrowAsync<ConflictException>()
            .WithMessage("Invited user is already in the group");
        _db.Invitations.Should().BeEmpty();
    }

    [Fact]
    public async Task Invite_ThrowsNotFound_WhenInviterIsNotMember()
    {
        await FluentActions
            .Awaiting(() => Invite(_guestId, "owner"))
            .Should()
            .ThrowAsync<NotFoundException>()
            .WithMessage("Group not found");
        _db.Invitations.Should().BeEmpty();
    }

    [Fact]
    public async Task Invite_ThrowsConflict_WhenAnotherMemberAlreadyInvited()
    {
        AddInvitation(inviterId: _ownerId);

        await FluentActions
            .Awaiting(() => Invite(_memberId))
            .Should()
            .ThrowAsync<ConflictException>()
            .WithMessage("A pending invitation already exists for this user.");
    }

    [Fact]
    public async Task Invite_ReplacesAnExpiredInvitation()
    {
        var expired = AddInvitation(expiresInDays: -1);

        var result = await Invite(_ownerId);

        expired.Status.Should().Be(InvitationStatus.Expired);
        result.InvitationId.Should().NotBe(expired.Id);
        _db.Invitations.Count(i => i.Status == InvitationStatus.Pending).Should().Be(1);
    }

    [Fact]
    public async Task GetReceived_ReturnsOnlyInvitationsThatStillWork()
    {
        var open = AddInvitation();
        AddInvitation(expiresInDays: -1);
        AddInvitation(InvitationStatus.Declined);
        AddInvitation(groupId: Guid.NewGuid());

        var received = await _sut.GetReceivedAsync(_guestId);

        var dto = received.Single();
        dto.Id.Should().Be(open.Id);
        dto.GroupName.Should().Be("Group");
        dto.InviterUsername.Should().Be("owner");
        dto.MemberCount.Should().Be(2);
        (await _sut.GetReceivedAsync(_memberId)).Should().BeEmpty();
    }

    [Fact]
    public async Task Accept_AddsMember_AndCanBeRepeated()
    {
        var invitation = AddInvitation();

        await _sut.AcceptAsync(_guestId, invitation.Id);
        var again = await _sut.AcceptAsync(_guestId, invitation.Id);

        again.GroupId.Should().Be(_groupId);
        invitation.Status.Should().Be(InvitationStatus.Accepted);
        invitation.AcceptedByUserId.Should().Be(_guestId);
        _db.UserGroups.Single(ug => ug.UserId == _guestId).Role.Should().Be(GroupRole.Member);
    }

    [Fact]
    public async Task Accept_DoesNotLetARemovedMemberBackIn()
    {
        var invitation = AddInvitation(InvitationStatus.Accepted);

        await FluentActions
            .Awaiting(() => _sut.AcceptAsync(_guestId, invitation.Id))
            .Should()
            .ThrowAsync<ConflictException>();
        _db.UserGroups.Should().NotContain(ug => ug.UserId == _guestId);
    }

    [Theory]
    [InlineData(InvitationStatus.Revoked)]
    [InlineData(InvitationStatus.Declined)]
    [InlineData(InvitationStatus.Expired)]
    public async Task AcceptAndDecline_ThrowConflict_WhenNotPending(InvitationStatus status)
    {
        var invitation = AddInvitation(status);

        await FluentActions
            .Awaiting(() => _sut.AcceptAsync(_guestId, invitation.Id))
            .Should()
            .ThrowAsync<ConflictException>();
        await FluentActions
            .Awaiting(() => _sut.DeclineAsync(_guestId, invitation.Id))
            .Should()
            .ThrowAsync<ConflictException>();
        invitation.Status.Should().Be(status);
    }

    [Fact]
    public async Task Accept_MarksExpired_WhenPastExpiry()
    {
        var invitation = AddInvitation(expiresInDays: -1);

        await FluentActions
            .Awaiting(() => _sut.AcceptAsync(_guestId, invitation.Id))
            .Should()
            .ThrowAsync<ConflictException>()
            .WithMessage("Invitation has expired.");
        invitation.Status.Should().Be(InvitationStatus.Expired);
    }

    [Fact]
    public async Task Accept_ThrowsNotFound_WhenGroupIsGone()
    {
        var invitation = AddInvitation(groupId: Guid.NewGuid());

        await FluentActions
            .Awaiting(() => _sut.AcceptAsync(_guestId, invitation.Id))
            .Should()
            .ThrowAsync<NotFoundException>()
            .WithMessage("This group no longer exists.");
    }

    [Fact]
    public async Task AcceptAndDecline_ThrowNotFound_WhenAddressedToSomeoneElse()
    {
        var invitation = AddInvitation();
        var strangerId = AddUser("stranger");
        await _db.SaveChangesAsync();

        await FluentActions
            .Awaiting(() => _sut.AcceptAsync(strangerId, invitation.Id))
            .Should()
            .ThrowAsync<NotFoundException>();
        await FluentActions
            .Awaiting(() => _sut.DeclineAsync(strangerId, invitation.Id))
            .Should()
            .ThrowAsync<NotFoundException>();
        invitation.Status.Should().Be(InvitationStatus.Pending);
    }

    [Fact]
    public async Task Decline_KeepsThePersonOut()
    {
        var invitation = AddInvitation();

        await _sut.DeclineAsync(_guestId, invitation.Id);

        invitation.Status.Should().Be(InvitationStatus.Declined);
        _db.UserGroups.Should().HaveCount(2);
    }

    [Fact]
    public async Task Cancel_IsForTheOwnerAndTheSender()
    {
        var ofOwner = AddInvitation(inviterId: _ownerId);
        var ofMember = AddInvitation(inviterId: _memberId);

        await FluentActions
            .Awaiting(() => _sut.CancelAsync(_memberId, ofOwner.Id))
            .Should()
            .ThrowAsync<ForbiddenException>();
        await FluentActions
            .Awaiting(() => _sut.CancelAsync(_guestId, ofOwner.Id))
            .Should()
            .ThrowAsync<NotFoundException>();
        await _sut.CancelAsync(_memberId, ofMember.Id);
        await _sut.CancelAsync(_ownerId, ofOwner.Id);

        ofOwner.Status.Should().Be(InvitationStatus.Revoked);
        ofMember.Status.Should().Be(InvitationStatus.Revoked);
    }
}
