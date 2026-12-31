using FluentAssertions;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging.Abstractions;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Admin.Services;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Tests.Unit.Services;

public class AdminInvitationServiceTests
{
    private readonly ApplicationDbContext _db = TestHelpers.CreateInMemoryDbContext();
    private readonly MemoryCache _cache = new(new MemoryCacheOptions());
    private readonly AdminInvitationService _sut;

    public AdminInvitationServiceTests()
    {
        _sut = new AdminInvitationService(
            _db,
            _cache,
            NullLogger<AdminInvitationService>.Instance
        );
    }

    [Theory]
    [InlineData(InvitationStatus.Pending)]
    [InlineData(InvitationStatus.Accepted)]
    [InlineData(InvitationStatus.Expired)]
    [InlineData(InvitationStatus.Revoked)]
    [InlineData(InvitationStatus.Declined)]
    public async Task Delete_RemovesOnlyThatInvitation_InAnyStatus(InvitationStatus status)
    {
        var invitation = new Invitation { Id = Guid.NewGuid(), Status = status };
        var other = new Invitation { Id = Guid.NewGuid(), Status = status };
        _db.Invitations.AddRange(invitation, other);
        await _db.SaveChangesAsync();
        _cache.Set(AdminStatsService.OverviewCacheKey, "cached");

        await _sut.DeleteAsync(Guid.NewGuid(), invitation.Id);

        _db.Invitations.Single().Id.Should().Be(other.Id);
        _cache.TryGetValue(AdminStatsService.OverviewCacheKey, out _).Should().BeFalse();
    }

    [Fact]
    public async Task Delete_ThrowsNotFound_WhenMissing()
    {
        await FluentActions
            .Awaiting(() => _sut.DeleteAsync(Guid.NewGuid(), Guid.NewGuid()))
            .Should()
            .ThrowAsync<NotFoundException>();
    }
}
