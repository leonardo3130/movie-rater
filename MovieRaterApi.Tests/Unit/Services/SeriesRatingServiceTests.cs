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
            .Awaiting(() => _sut.DeleteAsync(42, userId))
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
    public async Task GetAsync_ReturnsOwnAndGroupRatings_ButNotStrangers()
    {
        var userId = SeedUser("user");
        var partnerId = SeedUser("partner");
        var strangerId = SeedUser("stranger");
        SeedGroup(userId, partnerId);
        SeedGroup(strangerId);
        SeedRating(userId, 9);
        SeedRating(partnerId, 6);
        SeedRating(strangerId, 1);

        var result = await _sut.GetAsync(SeriesTmdbId, userId);

        result.SeriesTmdbId.Should().Be(SeriesTmdbId);
        result.MyRating!.RatingValue.Should().Be(9);
        result.Ratings.Select(r => r.Username).Should().BeEquivalentTo("user", "partner");
        result.AverageRating.Should().Be(7.5);
    }

    [Fact]
    public async Task GetAsync_ListsPartnerOnce_WhenSharingSeveralGroups()
    {
        var userId = SeedUser("user");
        var partnerId = SeedUser("partner");
        SeedGroup(userId, partnerId);
        SeedGroup(userId, partnerId);
        SeedRating(partnerId, 6);

        var result = await _sut.GetAsync(SeriesTmdbId, userId);

        result.MyRating.Should().BeNull();
        result.Ratings.Should().ContainSingle();
    }

    [Fact]
    public async Task GetAsync_ReturnsNullAverage_WhenThereAreNoRatings()
    {
        var result = await _sut.GetAsync(SeriesTmdbId, SeedUser("user"));

        result.AverageRating.Should().BeNull();
        result.MyRating.Should().BeNull();
        result.Ratings.Should().BeEmpty();
    }

    [Fact]
    public async Task DeleteAsync_RemovesOnlyOwnRating()
    {
        var userId = SeedUser("user");
        var partnerId = SeedUser("partner");
        SeedRating(userId, 9);
        SeedRating(partnerId, 6);

        await _sut.DeleteAsync(SeriesTmdbId, userId);

        _db.MediaRatings.Should().ContainSingle().Which.UserId.Should().Be(partnerId);
    }

    [Fact]
    public async Task DeleteAsync_ThrowsNotFound_WhenUserHasNotRated()
    {
        var userId = SeedUser("user");
        SeedRating(SeedUser("partner"), 6);

        await FluentActions
            .Awaiting(() => _sut.DeleteAsync(SeriesTmdbId, userId))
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

    private void SeedGroup(params Guid[] memberIds)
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
    }

    private Guid SeedRating(Guid userId, int value, string? review = null)
    {
        var id = Guid.NewGuid();
        var createdAt = DateTime.UtcNow.AddDays(-1);
        _db.MediaRatings.Add(
            new MediaRating
            {
                Id = id,
                UserId = userId,
                MediaId = _seriesId,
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
