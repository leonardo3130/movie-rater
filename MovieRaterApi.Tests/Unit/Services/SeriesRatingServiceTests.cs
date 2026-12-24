using FluentAssertions;
using Microsoft.Extensions.Logging;
using Moq;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Ratings.DTOs;
using MovieRaterApi.Features.Ratings.Services;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Tests.Unit.Services;

public class SeriesRatingServiceTests
{
    private const int SeriesTmdbId = 1396;

    private readonly ApplicationDbContext _db;
    private readonly SeriesRatingService _sut;
    private readonly Guid _seriesId = Guid.NewGuid();

    public SeriesRatingServiceTests()
    {
        _db = TestHelpers.CreateInMemoryDbContext();
        _sut = new SeriesRatingService(_db, new Mock<ILogger<SeriesRatingService>>().Object);
        _db.TvSeries.Add(
            new TvSeries
            {
                Id = _seriesId,
                TmdbId = SeriesTmdbId,
                Title = "Breaking Bad",
            }
        );
        _db.SaveChanges();
    }

    [Fact]
    public async Task UpsertAsync_CreatesRating_WhenNoneExists()
    {
        var userId = SeedUser("user");

        var result = await _sut.UpsertAsync(
            SeriesTmdbId,
            new UpsertSeriesRatingRequestDto { RatingValue = 9, Review = "Superb" },
            userId
        );

        result.RatingValue.Should().Be(9);
        result.Review.Should().Be("Superb");
        result.Username.Should().Be("user");
        var stored = _db.MediaRatings.Should().ContainSingle().Subject;
        stored.MediaId.Should().Be(_seriesId);
        stored.UserId.Should().Be(userId);
    }

    [Fact]
    public async Task UpsertAsync_UpdatesOwnRating_WhenItExists()
    {
        var userId = SeedUser("user");
        var otherId = SeedUser("other");
        var ratingId = SeedRating(userId, 5, "Meh");
        SeedRating(otherId, 3);

        var result = await _sut.UpsertAsync(
            SeriesTmdbId,
            new UpsertSeriesRatingRequestDto { RatingValue = 8 },
            userId
        );

        result.Id.Should().Be(ratingId);
        result.RatingValue.Should().Be(8);
        result.Review.Should().BeNull();
        result.UpdatedAt.Should().BeAfter(result.CreatedAt);
        _db.MediaRatings.Should().HaveCount(2);
        _db.MediaRatings.Single(r => r.UserId == otherId).RatingValue.Should().Be(3);
    }

    [Fact]
    public async Task AllOperations_ThrowNotFound_WhenSeriesIsNotCached()
    {
        var userId = SeedUser("user");

        await FluentActions
            .Awaiting(() => _sut.GetAsync(42, userId))
            .Should()
            .ThrowAsync<NotFoundException>();
        await FluentActions
            .Awaiting(() =>
                _sut.UpsertAsync(42, new UpsertSeriesRatingRequestDto { RatingValue = 8 }, userId)
            )
            .Should()
            .ThrowAsync<NotFoundException>();
        await FluentActions
            .Awaiting(() => _sut.DeleteAsync(42, null, userId))
            .Should()
            .ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task UpsertAsync_ThrowsNotFound_WhenTmdbIdBelongsToAMovie()
    {
        var userId = SeedUser("user");
        _db.Movies.Add(
            new Movie
            {
                Id = Guid.NewGuid(),
                TmdbId = 42,
                Title = "A movie",
            }
        );
        _db.SaveChanges();

        await FluentActions
            .Awaiting(() =>
                _sut.UpsertAsync(42, new UpsertSeriesRatingRequestDto { RatingValue = 8 }, userId)
            )
            .Should()
            .ThrowAsync<NotFoundException>();
    }

    [Fact]
    public async Task UpsertAsync_KeepsOneRatingPerGroupPlusAPersonalOne()
    {
        var userId = SeedUser("user");
        var couple = SeedGroup(userId);
        var friends = SeedGroup(userId);

        await RateAsync(userId, couple, 9);
        await RateAsync(userId, friends, 6);
        await RateAsync(userId, null, 3);
        await RateAsync(userId, couple, 10);

        _db.MediaRatings.Select(r => new { r.GroupId, r.RatingValue })
            .Should()
            .BeEquivalentTo(
                new[]
                {
                    new { GroupId = (Guid?)couple, RatingValue = 10 },
                    new { GroupId = (Guid?)friends, RatingValue = 6 },
                    new { GroupId = (Guid?)null, RatingValue = 3 },
                }
            );
    }

    [Fact]
    public async Task UpsertAsync_ThrowsForbidden_WhenUserIsNotInGroup()
    {
        var userId = SeedUser("user");
        var groupId = SeedGroup(SeedUser("other"));

        await FluentActions
            .Awaiting(() => RateAsync(userId, groupId, 8))
            .Should()
            .ThrowAsync<ForbiddenException>();
        _db.MediaRatings.Should().BeEmpty();
    }

    [Fact]
    public async Task GetAsync_SeparatesGroups_AndHidesOtherPeoplesPersonalRatings()
    {
        var userId = SeedUser("user");
        var partnerId = SeedUser("partner");
        var friendId = SeedUser("friend");
        var couple = SeedGroup(userId, partnerId);
        var friends = SeedGroup(userId, friendId);
        var foreign = SeedGroup(partnerId);
        SeedRating(userId, 9, groupId: couple);
        SeedRating(partnerId, 6, groupId: couple);
        SeedRating(friendId, 4, groupId: friends);
        SeedRating(userId, 2);
        SeedRating(partnerId, 1);
        SeedRating(partnerId, 1, groupId: foreign);

        var result = await _sut.GetAsync(SeriesTmdbId, userId);

        result.SeriesTmdbId.Should().Be(SeriesTmdbId);
        result.Groups.Should().HaveCount(3);

        var coupleRatings = result.Groups.Single(g => g.GroupId == couple);
        coupleRatings.AverageRating.Should().Be(7.5);
        coupleRatings.MyRating!.RatingValue.Should().Be(9);
        coupleRatings.Ratings.Select(r => r.Username).Should().BeEquivalentTo("user", "partner");

        var friendsRatings = result.Groups.Single(g => g.GroupId == friends);
        friendsRatings.MyRating.Should().BeNull();
        friendsRatings.Ratings.Should().ContainSingle();

        var personal = result.Groups.Single(g => g.GroupId == null);
        personal.GroupName.Should().BeNull();
        personal.Ratings.Should().ContainSingle().Which.RatingValue.Should().Be(2);
    }

    [Fact]
    public async Task GetAsync_PutsTheMostRecentlyRatedGroupFirst()
    {
        var userId = SeedUser("user");
        var older = SeedGroup(userId);
        var newer = SeedGroup(userId);
        SeedRating(userId, 9, groupId: older);
        await RateAsync(userId, newer, 5);

        var result = await _sut.GetAsync(SeriesTmdbId, userId);

        result.Groups.Select(g => g.GroupId).Should().Equal(newer, older);
    }

    [Fact]
    public async Task GetAsync_ReturnsNoGroups_WhenThereAreNoRatings()
    {
        var result = await _sut.GetAsync(SeriesTmdbId, SeedUser("user"));

        result.Groups.Should().BeEmpty();
    }

    [Fact]
    public async Task DeleteAsync_RemovesOnlyOwnRatingInThatGroup()
    {
        var userId = SeedUser("user");
        var partnerId = SeedUser("partner");
        var groupId = SeedGroup(userId, partnerId);
        SeedRating(userId, 9, groupId: groupId);
        SeedRating(partnerId, 6, groupId: groupId);
        SeedRating(userId, 7);

        await _sut.DeleteAsync(SeriesTmdbId, groupId, userId);

        _db.MediaRatings.Select(r => r.RatingValue).Should().BeEquivalentTo([6, 7]);
    }

    [Fact]
    public async Task DeleteAsync_ThrowsNotFound_WhenUserHasNotRated()
    {
        var userId = SeedUser("user");
        SeedRating(SeedUser("partner"), 6);

        await FluentActions
            .Awaiting(() => _sut.DeleteAsync(SeriesTmdbId, null, userId))
            .Should()
            .ThrowAsync<NotFoundException>()
            .WithMessage("Rating not found.");
    }

    private Guid SeedUser(string username)
    {
        var id = Guid.NewGuid();
        _db.Users.Add(
            new User
            {
                Id = id,
                Username = username,
                Email = $"{username}@test.com",
                PasswordHash = "h",
            }
        );
        _db.SaveChanges();
        return id;
    }

    private Task RateAsync(Guid userId, Guid? groupId, int value) =>
        _sut.UpsertAsync(
            SeriesTmdbId,
            new UpsertSeriesRatingRequestDto { GroupId = groupId, RatingValue = value },
            userId
        );

    private Guid SeedGroup(params Guid[] memberIds)
    {
        var groupId = Guid.NewGuid();
        _db.Groups.Add(new Group { Id = groupId, CreatedAt = DateTime.UtcNow });
        foreach (var memberId in memberIds)
            _db.UserGroups.Add(
                new UserGroup
                {
                    Id = Guid.NewGuid(),
                    GroupId = groupId,
                    UserId = memberId,
                }
            );
        _db.SaveChanges();
        return groupId;
    }

    private Guid SeedRating(
        Guid userId,
        int value,
        string? review = null,
        Guid? groupId = null
    )
    {
        var id = Guid.NewGuid();
        var createdAt = DateTime.UtcNow.AddDays(-1);
        _db.MediaRatings.Add(
            new MediaRating
            {
                Id = id,
                UserId = userId,
                MediaId = _seriesId,
                GroupId = groupId,
                RatingValue = value,
                Review = review,
                CreatedAt = createdAt,
                UpdatedAt = createdAt,
            }
        );
        _db.SaveChanges();
        return id;
    }
}
