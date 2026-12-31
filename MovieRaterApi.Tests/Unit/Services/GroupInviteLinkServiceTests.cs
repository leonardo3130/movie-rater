using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Groups.Services;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Tests.Unit.Services;

public class GroupInviteLinkServiceTests
{
    private readonly ApplicationDbContext _db = TestHelpers.CreateInMemoryDbContext();
    private readonly GroupInviteLinkService _sut;
    private readonly Guid _groupId = Guid.NewGuid();
    private readonly Guid _ownerId;
    private readonly Guid _memberId;
    private readonly Guid _outsiderId;

    public GroupInviteLinkServiceTests()
    {
        _sut = new GroupInviteLinkService(_db, NullLogger<GroupInviteLinkService>.Instance);
        _ownerId = AddUser("owner");
        _memberId = AddUser("member");
        _outsiderId = AddUser("outsider");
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

    private void ExpireLink()
    {
        _db.GroupInviteLinks.Single().ExpiresAt = DateTime.UtcNow.AddMinutes(-1);
        _db.SaveChanges();
    }

    [Fact]
    public async Task Create_ReturnsTheSameLink_WhileItWorks()
    {
        (await _sut.GetAsync(_memberId, _groupId)).Should().BeNull();

        var first = await _sut.CreateAsync(_memberId, _groupId, regenerate: false);
        var second = await _sut.CreateAsync(_ownerId, _groupId, regenerate: false);

        second.Token.Should().Be(first.Token);
        first.ExpiresAt.Should().BeCloseTo(DateTime.UtcNow.AddDays(7), TimeSpan.FromMinutes(1));
        (await _sut.GetAsync(_memberId, _groupId))!.Token.Should().Be(first.Token);
    }

    [Fact]
    public async Task Regenerate_StopsTheOldLink_AndIsForTheOwnerOnly()
    {
        var old = await _sut.CreateAsync(_ownerId, _groupId, regenerate: false);

        await FluentActions
            .Awaiting(() => _sut.CreateAsync(_memberId, _groupId, regenerate: true))
            .Should()
            .ThrowAsync<ForbiddenException>();
        var replaced = await _sut.CreateAsync(_ownerId, _groupId, regenerate: true);

        replaced.Token.Should().NotBe(old.Token);
        await FluentActions
            .Awaiting(() => _sut.JoinAsync(_outsiderId, old.Token))
            .Should()
            .ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task ExpiredLink_DoesNotWork_AndAnyMemberCanReplaceIt()
    {
        var old = await _sut.CreateAsync(_ownerId, _groupId, regenerate: false);
        ExpireLink();

        (await _sut.GetAsync(_memberId, _groupId)).Should().BeNull();
        await FluentActions
            .Awaiting(() => _sut.PreviewAsync(null, old.Token))
            .Should()
            .ThrowAsync<NotFoundException>();
        await FluentActions
            .Awaiting(() => _sut.JoinAsync(_outsiderId, old.Token))
            .Should()
            .ThrowAsync<NotFoundException>();

        var replaced = await _sut.CreateAsync(_memberId, _groupId, regenerate: false);
        replaced.Token.Should().NotBe(old.Token);
        _db.GroupInviteLinks.Should().ContainSingle();
    }

    [Fact]
    public async Task Disable_IsForTheOwnerOnly()
    {
        var link = await _sut.CreateAsync(_memberId, _groupId, regenerate: false);

        await FluentActions
            .Awaiting(() => _sut.DisableAsync(_memberId, _groupId))
            .Should()
            .ThrowAsync<ForbiddenException>();
        await _sut.DisableAsync(_ownerId, _groupId);

        await FluentActions
            .Awaiting(() => _sut.JoinAsync(_outsiderId, link.Token))
            .Should()
            .ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task Outsider_CannotSeeOrCreateTheLink()
    {
        await FluentActions
            .Awaiting(() => _sut.GetAsync(_outsiderId, _groupId))
            .Should()
            .ThrowAsync<NotFoundException>();
        await FluentActions
            .Awaiting(() => _sut.CreateAsync(_outsiderId, _groupId, regenerate: false))
            .Should()
            .ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task Preview_TellsMembersApartFromVisitors()
    {
        var link = await _sut.CreateAsync(_memberId, _groupId, regenerate: false);

        var visitor = await _sut.PreviewAsync(null, link.Token);
        var member = await _sut.PreviewAsync(_ownerId, link.Token);

        visitor.GroupName.Should().Be("Group");
        visitor.InviterUsername.Should().Be("member");
        visitor.MemberCount.Should().Be(2);
        visitor.JoinedGroupId.Should().BeNull();
        member.JoinedGroupId.Should().Be(_groupId);
    }

    [Fact]
    public async Task Join_AddsAMember_AndSettlesTheirPendingInvitation()
    {
        var link = await _sut.CreateAsync(_ownerId, _groupId, regenerate: false);
        var invitation = new Invitation
        {
            Id = Guid.NewGuid(),
            GroupId = _groupId,
            InviterUserId = _ownerId,
            InviteeEmail = "outsider@test.com",
            Status = InvitationStatus.Pending,
            ExpiresAt = DateTime.UtcNow.AddDays(1),
        };
        _db.Invitations.Add(invitation);
        await _db.SaveChangesAsync();

        await _sut.JoinAsync(_outsiderId, link.Token);
        var again = await _sut.JoinAsync(_outsiderId, link.Token);

        again.GroupId.Should().Be(_groupId);
        _db.UserGroups.Single(ug => ug.UserId == _outsiderId).Role.Should().Be(GroupRole.Member);
        invitation.Status.Should().Be(InvitationStatus.Accepted);
        invitation.AcceptedByUserId.Should().Be(_outsiderId);
    }
}
