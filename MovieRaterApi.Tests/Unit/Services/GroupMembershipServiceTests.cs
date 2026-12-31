using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Authentication.Infrastructure;
using MovieRaterApi.Features.Groups.Services;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Tests.Unit.Services;

/// <summary>Who can do what in a group, and what happens when somebody goes.</summary>
public class GroupMembershipServiceTests
{
    private readonly ApplicationDbContext _db = TestHelpers.CreateInMemoryDbContext();
    private readonly Guid _groupId = Guid.NewGuid();
    private readonly User _owner;
    private readonly User _member;

    public GroupMembershipServiceTests()
    {
        _owner = AddUser("owner");
        _member = AddUser("member");
        _db.Groups.Add(new Group { Id = _groupId, Name = "Group" });
        AddToGroup(_owner, GroupRole.Owner);
        AddToGroup(_member, GroupRole.Member);
        _db.SaveChanges();
    }

    private User AddUser(string name)
    {
        var user = new User { Id = Guid.NewGuid(), Username = name, Email = $"{name}@test.com" };
        _db.Users.Add(user);
        return user;
    }

    private void AddToGroup(User user, GroupRole role) =>
        _db.UserGroups.Add(
            new UserGroup { Id = Guid.NewGuid(), GroupId = _groupId, UserId = user.Id, Role = role }
        );

    private GroupService As(User user)
    {
        var currentUser = new Mock<ICurrentUser>();
        currentUser.Setup(u => u.UserId).Returns(user.Id);
        return new GroupService(_db, NullLogger<GroupService>.Instance, currentUser.Object);
    }

    private Invitation AddInvitation(User inviter, string email = "guest@test.com")
    {
        var invitation = new Invitation
        {
            Id = Guid.NewGuid(),
            GroupId = _groupId,
            InviterUserId = inviter.Id,
            InviteeEmail = email,
            Status = InvitationStatus.Pending,
            ExpiresAt = DateTime.UtcNow.AddDays(1),
        };
        _db.Invitations.Add(invitation);
        _db.SaveChanges();
        return invitation;
    }

    private MovieList ShareList(User owner, params Guid[] groupIds)
    {
        var list = new MovieList
        {
            Id = Guid.NewGuid(),
            OwnerUserId = owner.Id,
            Name = "List",
            IsPrivate = false,
            CanGroupEdit = true,
        };
        _db.MovieLists.Add(list);
        foreach (var id in groupIds)
            _db.MovieListGroups.Add(new MovieListGroup { MovieListId = list.Id, GroupId = id });
        _db.SaveChanges();
        return list;
    }

    [Fact]
    public async Task Member_CannotRenameDeleteRemoveOrTransfer()
    {
        var sut = As(_member);

        await FluentActions
            .Awaiting(() => sut.ChangeGroupName(_groupId, "Renamed"))
            .Should()
            .ThrowAsync<ForbiddenException>();
        _db.Groups.Single().Name.Should().Be("Group");
        await FluentActions
            .Awaiting(() => sut.DeleteGroup(_groupId))
            .Should()
            .ThrowAsync<ForbiddenException>();
        await FluentActions
            .Awaiting(() => sut.RemoveMember(_groupId, _owner.Id))
            .Should()
            .ThrowAsync<ForbiddenException>();
        await FluentActions
            .Awaiting(() => sut.TransferOwnership(_groupId, _member.Id))
            .Should()
            .ThrowAsync<ForbiddenException>();
        _db.UserGroups.Should().HaveCount(2);
    }

    [Fact]
    public async Task Owner_CanRename()
    {
        (await As(_owner).ChangeGroupName(_groupId, " Renamed ")).Name.Should().Be("Renamed");
    }

    [Fact]
    public async Task Outsider_GetsNotFound()
    {
        var sut = As(AddUser("outsider"));

        await FluentActions
            .Awaiting(() => sut.LeaveGroup(_groupId))
            .Should()
            .ThrowAsync<NotFoundException>();
        await FluentActions
            .Awaiting(() => sut.RemoveMember(_groupId, _member.Id))
            .Should()
            .ThrowAsync<NotFoundException>();
        await FluentActions
            .Awaiting(() => sut.TransferOwnership(_groupId, _member.Id))
            .Should()
            .ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task LeaveGroup_StopsSharingOnlyTheListsOfWhoLeaves()
    {
        var otherGroup = new Group { Id = Guid.NewGuid(), Name = "Other" };
        _db.Groups.Add(otherGroup);
        var onlyHere = ShareList(_member, _groupId);
        var alsoElsewhere = ShareList(_member, _groupId, otherGroup.Id);
        var ofOwner = ShareList(_owner, _groupId);

        await As(_member).LeaveGroup(_groupId);

        _db.UserGroups.Single().UserId.Should().Be(_owner.Id);
        _db.MovieListGroups.Select(s => new { s.MovieListId, s.GroupId })
            .Should()
            .BeEquivalentTo(
                [
                    new { MovieListId = alsoElsewhere.Id, GroupId = otherGroup.Id },
                    new { MovieListId = ofOwner.Id, GroupId = _groupId },
                ]
            );
        onlyHere.IsPrivate.Should().BeTrue();
        onlyHere.CanGroupEdit.Should().BeFalse();
        alsoElsewhere.IsPrivate.Should().BeFalse();
    }

    [Fact]
    public async Task LeaveGroup_OwnerHasToTransferFirst()
    {
        await FluentActions
            .Awaiting(() => As(_owner).LeaveGroup(_groupId))
            .Should()
            .ThrowAsync<ConflictException>()
            .WithMessage("Make someone else the owner*");

        await As(_owner).TransferOwnership(_groupId, _member.Id);
        await As(_owner).LeaveGroup(_groupId);

        var left = _db.UserGroups.Single();
        left.UserId.Should().Be(_member.Id);
        left.Role.Should().Be(GroupRole.Owner);
    }

    [Fact]
    public async Task LeaveGroup_LastMemberHasToDelete()
    {
        await As(_member).LeaveGroup(_groupId);

        await FluentActions
            .Awaiting(() => As(_owner).LeaveGroup(_groupId))
            .Should()
            .ThrowAsync<ConflictException>()
            .WithMessage("You are the only member*");
    }

    [Fact]
    public async Task RemoveMember_DisablesTheLink_AndRevokesTheInvitationsTheySent()
    {
        _db.GroupInviteLinks.Add(
            new GroupInviteLink
            {
                Id = Guid.NewGuid(),
                GroupId = _groupId,
                Token = "token",
                CreatedByUserId = _owner.Id,
                ExpiresAt = DateTime.UtcNow.AddDays(1),
            }
        );
        var ofMember = AddInvitation(_member);
        var ofOwner = AddInvitation(_owner, "other@test.com");

        await As(_owner).RemoveMember(_groupId, _member.Id);

        _db.UserGroups.Should().ContainSingle(ug => ug.UserId == _owner.Id);
        _db.GroupInviteLinks.Should().BeEmpty();
        ofMember.Status.Should().Be(InvitationStatus.Revoked);
        ofOwner.Status.Should().Be(InvitationStatus.Pending);
    }

    [Fact]
    public async Task RemoveMember_RejectsSelfAndStrangers()
    {
        await FluentActions
            .Awaiting(() => As(_owner).RemoveMember(_groupId, _owner.Id))
            .Should()
            .ThrowAsync<BadRequestException>();
        await FluentActions
            .Awaiting(() => As(_owner).RemoveMember(_groupId, Guid.NewGuid()))
            .Should()
            .ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task DeleteGroup_RevokesPendingInvitations()
    {
        var invitation = AddInvitation(_member);

        await As(_owner).DeleteGroup(_groupId);

        invitation.Status.Should().Be(InvitationStatus.Revoked);
        _db.Groups.Should().BeEmpty();
    }

    [Fact]
    public async Task GetGroups_ShowsOnlyInvitationsThatStillWork()
    {
        AddUser("guest");
        AddUser("late");
        AddInvitation(_member);
        AddInvitation(_member, "late@test.com").ExpiresAt = DateTime.UtcNow.AddDays(-1);
        await _db.SaveChangesAsync();

        var group = (await As(_owner).GetGroups()).Single();

        var pending = group.PendingInvitations.Single();
        pending.InviteeUsername.Should().Be("guest");
        pending.InviterUsername.Should().Be("member");
        group.Users.First().Role.Should().Be(GroupRole.Owner);
    }
}
