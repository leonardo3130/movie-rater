using FluentAssertions;
using Microsoft.Extensions.Logging;
using Moq;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Ratings.DTOs;
using MovieRaterApi.Features.Ratings.Services;
using MovieRaterApi.Infrastructure.Exceptions;

namespace MovieRaterApi.Tests.Unit.Services;

public class RatedItemServiceTests
{
    private static readonly DateTime Start = new(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);

    private readonly ApplicationDbContext _db = TestHelpers.CreateInMemoryDbContext();
    private readonly RatedItemService _sut;
    private readonly Guid _me;
    private readonly Guid _partner;
    private readonly Guid _stranger;
    private readonly Guid _groupId;
    private int _tmdbId = 1;

    public RatedItemServiceTests()
    {
        _sut = new RatedItemService(_db, new Mock<ILogger<RatedItemService>>().Object);
        _me = SeedUser("me");
        _partner = SeedUser("partner");
        _stranger = SeedUser("stranger");
        _groupId = SeedGroup(_me, _partner);
    }

    [Fact]
    public async Task GetAsync_MergesMoviesEpisodesAndSeries_MostRecentFirst()
    {
        var movie = SeedMedia(new Movie { Title = "Inception", PosterUrl = "movie.jpg" });
        var series = new TvSeries { Title = "Breaking Bad", PosterUrl = "series.jpg" };
        SeedMedia(series);
        var season = new TvSeason { SeasonNumber = 1, SeriesId = series.Id };
        SeedMedia(season);
        var episode = SeedMedia(
            new TvEpisode
            {
                Title = "Pilot",
                PosterUrl = "still.jpg",
                SeasonNumber = 1,
                EpisodeNumber = 1,
                SeasonId = season.Id,
            }
        );
        var movieSession = SeedSession(movie, _groupId, _me, day: 1, (_me, 8), (_partner, 5));
        SeedSession(episode, _groupId, _me, day: 3, (_me, 7));
        SeedSeriesRating(series.Id, _me, 9, day: 2, _groupId);
        SeedSeriesRating(series.Id, _partner, 6, day: 2, _groupId);

        var result = await _sut.GetAsync(new RatedItemsQueryDto(), _me);

        result.TotalCount.Should().Be(3);
        result.Items.Select(i => i.Title).Should().Equal("Pilot", "Breaking Bad", "Inception");

        var episodeItem = result.Items[0];
        episodeItem.SeriesTitle.Should().Be("Breaking Bad");
        episodeItem.SeasonNumber.Should().Be(1);
        episodeItem.EpisodeNumber.Should().Be(1);
        episodeItem.PosterUrl.Should().Be("series.jpg");

        var seriesItem = result.Items[1];
        seriesItem.MediaType.Should().Be(MediaType.TvSeries);
        seriesItem.WatchSessionId.Should().BeNull();
        seriesItem.TmdbId.Should().Be(series.TmdbId);
        seriesItem.AverageRating.Should().Be(7.5);
        seriesItem.Ratings.Should().HaveCount(2);

        var movieItem = result.Items[2];
        movieItem.WatchSessionId.Should().Be(movieSession);
        movieItem.AverageRating.Should().Be(6.5);
        movieItem.Ratings.Select(r => r.Username).Should().BeEquivalentTo("me", "partner");
    }

    [Fact]
    public async Task GetAsync_HidesStrangersAndUnratedSessions()
    {
        var movie = SeedMedia(new Movie { Title = "Movie" });
        var series = SeedMedia(new TvSeries { Title = "Series" });
        SeedSession(movie, _groupId, _me, day: 1);
        SeedSession(movie, null, _stranger, day: 1, (_stranger, 8));
        SeedSession(movie, null, _partner, day: 1, (_partner, 8));
        SeedSeriesRating(series, _stranger, 10, day: 1);

        var result = await _sut.GetAsync(new RatedItemsQueryDto(), _me);

        result.TotalCount.Should().Be(0);
        result.Items.Should().BeEmpty();
    }

    [Fact]
    public async Task GetAsync_ListsASeriesOncePerGroup_WithSeparateAverages()
    {
        var series = SeedMedia(new TvSeries { Title = "Series" });
        SeedSeriesRating(series, _me, 8, day: 2, _groupId);
        SeedSeriesRating(series, _partner, 4, day: 1, _groupId);
        SeedSeriesRating(series, _me, 10, day: 1);
        SeedSeriesRating(series, _partner, 1, day: 5);

        var result = await _sut.GetAsync(new RatedItemsQueryDto(), _me);

        result.TotalCount.Should().Be(2);
        result.Items.Select(i => i.GroupId).Should().Equal(_groupId, null);
        result.Items[0].AverageRating.Should().Be(6);
        result.Items[0].RatedAt.Should().Be(Start.AddDays(2));
        result.Items[0].Ratings.Should().HaveCount(2);
        result.Items[1].AverageRating.Should().Be(10);
        result.Items[1].Ratings.Should().ContainSingle();
    }

    [Fact]
    public async Task GetAsync_FiltersByGroup()
    {
        var friend = SeedUser("friend");
        var otherGroup = SeedGroup(_me, friend);
        var movie = SeedMedia(new Movie { Title = "Movie" });
        var series = SeedMedia(new TvSeries { Title = "Friend series" });
        SeedSession(movie, _groupId, _me, day: 1, (_me, 8));
        SeedSeriesRating(series, friend, 7, day: 2, otherGroup);
        SeedSeriesRating(series, _me, 2, day: 3);

        var first = await _sut.GetAsync(new RatedItemsQueryDto { GroupId = _groupId }, _me);
        var second = await _sut.GetAsync(new RatedItemsQueryDto { GroupId = otherGroup }, _me);

        first.Items.Select(i => i.Title).Should().Equal("Movie");
        second.Items.Select(i => i.Title).Should().Equal("Friend series");
    }

    [Fact]
    public async Task GetAsync_ThrowsForbidden_WhenUserIsNotInGroup()
    {
        await FluentActions
            .Awaiting(() =>
                _sut.GetAsync(new RatedItemsQueryDto { GroupId = _groupId }, _stranger)
            )
            .Should()
            .ThrowAsync<ForbiddenException>();
    }

    [Theory]
    [InlineData(MediaType.Movie, "Movie")]
    [InlineData(MediaType.TvSeries, "Series")]
    public async Task GetAsync_FiltersByMediaType(MediaType type, string expected)
    {
        SeedSession(SeedMedia(new Movie { Title = "Movie" }), _groupId, _me, 1, (_me, 8));
        SeedSeriesRating(SeedMedia(new TvSeries { Title = "Series" }), _me, 9, day: 1);

        var result = await _sut.GetAsync(new RatedItemsQueryDto { MediaType = type }, _me);

        result.TotalCount.Should().Be(1);
        result.Items.Single().Title.Should().Be(expected);
    }

    [Fact]
    public async Task GetAsync_SortsByAverageAndPages()
    {
        SeedSession(SeedMedia(new Movie { Title = "Mid" }), _groupId, _me, 1, (_me, 6));
        SeedSession(SeedMedia(new Movie { Title = "Low" }), _groupId, _me, 2, (_me, 2));
        SeedSeriesRating(SeedMedia(new TvSeries { Title = "Top" }), _me, 9, day: 0);

        var highest = await _sut.GetAsync(
            new RatedItemsQueryDto { Sort = RatedItemSort.Highest },
            _me
        );
        var lowest = await _sut.GetAsync(
            new RatedItemsQueryDto
            {
                Sort = RatedItemSort.Lowest,
                Page = 2,
                PageSize = 2,
            },
            _me
        );

        highest.Items.Select(i => i.Title).Should().Equal("Top", "Mid", "Low");
        lowest.TotalCount.Should().Be(3);
        lowest.Items.Select(i => i.Title).Should().Equal("Top");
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

    private Guid SeedGroup(params Guid[] memberIds)
    {
        var groupId = Guid.NewGuid();
        _db.Groups.Add(new Group { Id = groupId, CreatedAt = Start });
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

    private Guid SeedMedia(Media media)
    {
        media.Id = Guid.NewGuid();
        media.TmdbId = _tmdbId++;
        _db.Media.Add(media);
        _db.SaveChanges();
        return media.Id;
    }

    private Guid SeedSession(
        Guid mediaId,
        Guid? groupId,
        Guid creatorId,
        int day,
        params (Guid UserId, int Value)[] ratings
    )
    {
        var id = Guid.NewGuid();
        _db.WatchSessions.Add(
            new WatchSession
            {
                Id = id,
                GroupId = groupId,
                MediaId = mediaId,
                WatchedAt = Start,
                CreatedByUserId = creatorId,
            }
        );
        foreach (var (userId, value) in ratings)
            _db.Ratings.Add(
                new Rating
                {
                    Id = Guid.NewGuid(),
                    WatchSessionId = id,
                    UserId = userId,
                    RatingValue = value,
                    CreatedAt = Start.AddDays(day),
                    UpdatedAt = Start.AddDays(day),
                }
            );
        _db.SaveChanges();
        return id;
    }

    private void SeedSeriesRating(
        Guid seriesId,
        Guid userId,
        int value,
        int day,
        Guid? groupId = null
    )
    {
        _db.MediaRatings.Add(
            new MediaRating
            {
                Id = Guid.NewGuid(),
                MediaId = seriesId,
                GroupId = groupId,
                UserId = userId,
                RatingValue = value,
                CreatedAt = Start.AddDays(day),
                UpdatedAt = Start.AddDays(day),
            }
        );
        _db.SaveChanges();
    }
}
