using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Authentication.DTOs;
using MovieRaterApi.Features.Dashboard.DTOs;
using MovieRaterApi.Features.Ratings.DTOs;
using MovieRaterApi.Features.WatchSessions.DTOs;
using Testcontainers.PostgreSql;

namespace MovieRaterApi.Tests.Integration.Ratings;

public class SeriesRatingsIntegrationTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgresContainer;
    private WebApplicationFactory<Program> _factory = null!;
    private HttpClient _client = null!;
    private ApplicationDbContext _db = null!;

    public SeriesRatingsIntegrationTests()
    {
        _postgresContainer = new PostgreSqlBuilder("postgres:17")
            .WithCleanUp(true)
            .WithDatabase("movierater_test")
            .WithUsername("postgres")
            .WithPassword("postgres")
            .Build();
    }

    public async Task InitializeAsync()
    {
        await _postgresContainer.StartAsync();

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseSetting(
                "ConnectionStrings:DefaultConnection",
                _postgresContainer.GetConnectionString()
            );
            builder.UseSetting("Jwt:Issuer", "MovieRaterApi");
            builder.UseSetting("Jwt:Audience", "MovieRaterWeb");
            builder.UseSetting("Jwt:AccessTokenMinutes", "15");
            builder.UseSetting("Jwt:RefreshTokenDays", "30");
            builder.UseSetting(
                "Jwt:SigningKey",
                "test-signing-key-that-is-at-least-32-characters-long-for-testing"
            );

            builder.ConfigureServices(services =>
            {
                var descriptor = services.SingleOrDefault(d =>
                    d.ServiceType == typeof(DbContextOptions<ApplicationDbContext>)
                );
                if (descriptor is not null)
                    services.Remove(descriptor);

                services.AddDbContext<ApplicationDbContext>(options =>
                    options.UseNpgsql(_postgresContainer.GetConnectionString())
                );
            });
        });

        _client = _factory.CreateClient(
            new WebApplicationFactoryClientOptions
            {
                HandleCookies = true,
                BaseAddress = new Uri("https://localhost"),
            }
        );

        var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();
        optionsBuilder.UseNpgsql(_postgresContainer.GetConnectionString());
        _db = new ApplicationDbContext(optionsBuilder.Options);
        _db.Database.EnsureCreated();
    }

    public async Task DisposeAsync()
    {
        await _db.DisposeAsync();
        _client.Dispose();
        _factory.Dispose();
        await _postgresContainer.DisposeAsync();
    }

    private const int SeriesTmdbId = 1396;
    private const string Url = "/api/tv/1396/ratings";

    [Fact]
    public async Task Partners_CanRateEditAndRemove_InsideTheirGroupOnly()
    {
        await SeedSeriesAsync();
        var (aliceToken, aliceId) = await RegisterAsync("alice");
        var (bobToken, bobId) = await RegisterAsync("bob");
        var (friendToken, friendId) = await RegisterAsync("friend");
        var couple = await SeedGroupAsync(aliceId, bobId);
        var friends = await SeedGroupAsync(aliceId, friendId);

        await PutOkAsync(aliceToken, 7, couple, "Good");
        await PutOkAsync(aliceToken, 9, couple, "Grew on me");
        await PutOkAsync(aliceToken, 4, friends);
        await PutOkAsync(aliceToken, 2, null, "Secret");
        await PutOkAsync(bobToken, 6, couple);

        var seenByBob = (await GetAsync(bobToken)).Groups.Should().ContainSingle().Subject;
        seenByBob.GroupId.Should().Be(couple);
        seenByBob.GroupName.Should().Be("Group");
        seenByBob.MyRating!.RatingValue.Should().Be(6);
        seenByBob.AverageRating.Should().Be(7.5);
        seenByBob.Ratings.Single(r => r.UserId == aliceId).Review.Should().Be("Grew on me");

        var seenByFriend = (await GetAsync(friendToken)).Groups.Should().ContainSingle().Subject;
        seenByFriend.GroupId.Should().Be(friends);
        seenByFriend.Ratings.Should().ContainSingle().Which.RatingValue.Should().Be(4);

        (await GetAsync(aliceToken)).Groups.Should().HaveCount(3);
        (await PutAsync(friendToken, 1, couple)).StatusCode.Should().Be(HttpStatusCode.Forbidden);

        Authenticate(aliceToken);
        var coupleUrl = $"{Url}?groupId={couple}";
        (await _client.DeleteAsync(coupleUrl)).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await _client.DeleteAsync(coupleUrl)).StatusCode.Should().Be(HttpStatusCode.NotFound);

        (await GetAsync(aliceToken))
            .Groups.Single(g => g.GroupId == couple)
            .Ratings.Should()
            .ContainSingle()
            .Which.UserId.Should()
            .Be(bobId);
        (await GetAsync(friendToken)).Groups.Should().ContainSingle();
    }

    [Fact]
    public async Task RatingASeries_DoesNotCountAsAWatchSession()
    {
        await SeedSeriesAsync();
        var (token, userId) = await RegisterAsync("alice");
        var groupId = await SeedGroupAsync(userId);

        await PutOkAsync(token, 9, groupId);

        var dashboard = await _client.GetFromJsonAsync<DashboardResponseDto>(
            $"/api/dashboard/{groupId}"
        );
        dashboard!.HighestRatedSeries!.Title.Should().Be("Breaking Bad");
        dashboard.HighestRatedSeries.AverageRating.Should().Be(9);
        dashboard.MoviesWatched.Should().Be(0);
        dashboard.AverageRating.Should().Be(0);

        var heatmap = await _client.GetFromJsonAsync<HeatmapResponseDto>(
            $"/api/watch-sessions/heatmap?days=30&groupId={groupId}"
        );
        heatmap!.DailyCounts.Should().BeEmpty();
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task ConcurrentFirstRatings_StoreASingleRow(bool inGroup)
    {
        await SeedSeriesAsync();
        var (token, userId) = await RegisterAsync("alice");
        Guid? groupId = inGroup ? await SeedGroupAsync(userId) : null;

        var responses = await Task.WhenAll(
            Enumerable.Range(1, 8).Select(value => PutAsync(token, value, groupId))
        );

        responses.Should().OnlyContain(r => r.StatusCode == HttpStatusCode.OK);
        (await _db.MediaRatings.CountAsync(r => r.UserId == userId)).Should().Be(1);
    }

    [Fact]
    public async Task InvalidRequests_AreRejected()
    {
        (await _client.GetAsync(Url)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

        var (token, _) = await RegisterAsync("alice");
        (await PutAsync(token, 8)).StatusCode.Should().Be(HttpStatusCode.NotFound);

        await SeedSeriesAsync();
        (await PutAsync(token, 0)).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await PutAsync(token, 11)).StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await PutAsync(token, 5, review: new string('x', 5001)))
            .StatusCode.Should()
            .Be(HttpStatusCode.BadRequest);
        (await _db.MediaRatings.AnyAsync()).Should().BeFalse();
    }

    [Fact]
    public async Task RatingsList_MergesSeriesAndSessions_InPostgres()
    {
        await SeedSeriesAsync();
        var (aliceToken, aliceId) = await RegisterAsync("alice");
        var (bobToken, bobId) = await RegisterAsync("bob");
        var (outsiderToken, _) = await RegisterAsync("outsider");
        var groupId = await SeedGroupAsync(aliceId, bobId);

        var movie = new Movie { Id = Guid.NewGuid(), TmdbId = 27205, Title = "Inception" };
        var season = new TvSeason
        {
            Id = Guid.NewGuid(),
            TmdbId = 1,
            SeasonNumber = 1,
            Title = "Season 1",
            SeriesId = await _db.TvSeries.Select(s => s.Id).SingleAsync(),
        };
        var episode = new TvEpisode
        {
            Id = Guid.NewGuid(),
            TmdbId = 2,
            Title = "Pilot",
            SeasonNumber = 1,
            EpisodeNumber = 1,
            SeasonId = season.Id,
        };
        _db.AddRange(movie, season, episode);
        await _db.SaveChangesAsync();

        Authenticate(aliceToken);
        await RateSessionAsync(movie.Id, groupId, 8);
        await RateSessionAsync(episode.Id, groupId, 5);
        await PutOkAsync(aliceToken, 10, groupId);
        await PutOkAsync(aliceToken, 1, null);
        await PutOkAsync(bobToken, 9, groupId);

        Authenticate(bobToken);
        var all = await ListAsync($"groupId={groupId}&sort=Highest");
        all.TotalCount.Should().Be(3);
        all.Items.Select(i => i.Title).Should().Equal("Breaking Bad", "Inception", "Pilot");
        all.Items[0].AverageRating.Should().Be(9.5);
        all.Items[0].Ratings.Should().HaveCount(2);
        all.Items[2].SeriesTitle.Should().Be("Breaking Bad");

        (await ListAsync("")).Items.Select(i => i.Title)
            .Should()
            .Equal("Breaking Bad", "Pilot", "Inception");
        (await ListAsync("mediaType=TvEpisode")).Items.Single().Title.Should().Be("Pilot");
        var secondPage = await ListAsync("sort=Lowest&page=2&pageSize=2");
        secondPage.TotalCount.Should().Be(3);
        secondPage.Items.Single().Title.Should().Be("Breaking Bad");

        (await _client.GetAsync("/api/ratings?mediaType=TvSeason"))
            .StatusCode.Should()
            .Be(HttpStatusCode.BadRequest);

        var dashboard = await _client.GetFromJsonAsync<DashboardResponseDto>(
            $"/api/dashboard/{groupId}"
        );
        dashboard!.HighestRatedMovie!.TmdbId.Should().Be(27205);
        dashboard.LowestRatedMovie!.MediaType.Should().Be(MediaType.TvEpisode);
        dashboard.LowestRatedMovie.SeriesTmdbId.Should().Be(SeriesTmdbId);
        dashboard.LowestRatedMovie.EpisodeNumber.Should().Be(1);

        Authenticate(aliceToken);
        var lowest = await ListAsync("mediaType=TvSeries&sort=Lowest");
        lowest.Items.Select(i => i.GroupId).Should().Equal(null, groupId);
        lowest.Items.Select(i => i.AverageRating).Should().Equal(1, 9.5);
        lowest.Items[1].GroupName.Should().Be("Group");

        Authenticate(outsiderToken);
        (await ListAsync("")).TotalCount.Should().Be(0);
        (await _client.GetAsync($"/api/ratings?groupId={groupId}"))
            .StatusCode.Should()
            .Be(HttpStatusCode.Forbidden);

        _client.DefaultRequestHeaders.Authorization = null;
        (await _client.GetAsync("/api/ratings"))
            .StatusCode.Should()
            .Be(HttpStatusCode.Unauthorized);
    }

    private async Task<RatedItemsResponseDto> ListAsync(string query) =>
        (await _client.GetFromJsonAsync<RatedItemsResponseDto>($"/api/ratings?{query}"))!;

    private async Task RateSessionAsync(Guid mediaId, Guid groupId, int value)
    {
        var created = await _client.PostAsJsonAsync(
            "/api/watch-sessions",
            new CreateWatchSessionRequestDto
            {
                MediaId = mediaId,
                GroupId = groupId,
                WatchedAt = DateTime.UtcNow,
            }
        );
        created.EnsureSuccessStatusCode();
        var session = await created.Content.ReadFromJsonAsync<WatchSessionResponseDto>();
        var rated = await _client.PostAsJsonAsync(
            $"/api/watch-sessions/{session!.Id}/ratings",
            new CreateRatingRequestDto { RatingValue = value }
        );
        rated.EnsureSuccessStatusCode();
    }

    private void Authenticate(string token) =>
        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);

    private async Task PutOkAsync(string token, int value, Guid? groupId, string? review = null) =>
        (await PutAsync(token, value, groupId, review)).StatusCode.Should().Be(HttpStatusCode.OK);

    private Task<HttpResponseMessage> PutAsync(
        string token,
        int value,
        Guid? groupId = null,
        string? review = null
    )
    {
        Authenticate(token);
        return _client.PutAsJsonAsync(
            Url,
            new UpsertSeriesRatingRequestDto
            {
                GroupId = groupId,
                RatingValue = value,
                Review = review,
            }
        );
    }

    private async Task<SeriesRatingsResponseDto> GetAsync(string token)
    {
        Authenticate(token);
        return (await _client.GetFromJsonAsync<SeriesRatingsResponseDto>(Url))!;
    }

    private async Task<(string Token, Guid UserId)> RegisterAsync(string username)
    {
        var response = await _client.PostAsJsonAsync(
            "/api/auth/register",
            new RegisterRequestDto
            {
                Username = username,
                Email = $"{username}@test.com",
                Password = "Password123!",
            }
        );
        response.EnsureSuccessStatusCode();
        var auth = await response.Content.ReadFromJsonAsync<AuthResponseDto>();
        var userId = await _db
            .Users.Where(u => u.Username == username)
            .Select(u => u.Id)
            .SingleAsync();
        return (auth!.AccessToken, userId);
    }

    private async Task SeedSeriesAsync()
    {
        _db.TvSeries.Add(
            new TvSeries
            {
                Id = Guid.NewGuid(),
                TmdbId = SeriesTmdbId,
                Title = "Breaking Bad",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
            }
        );
        await _db.SaveChangesAsync();
    }

    private async Task<Guid> SeedGroupAsync(params Guid[] memberIds)
    {
        var groupId = Guid.NewGuid();
        _db.Groups.Add(
            new Group
            {
                Id = groupId,
                Name = "Group",
                CreatedAt = DateTime.UtcNow,
            }
        );
        foreach (var memberId in memberIds)
            _db.UserGroups.Add(
                new UserGroup
                {
                    Id = Guid.NewGuid(),
                    GroupId = groupId,
                    UserId = memberId,
                }
            );
        await _db.SaveChangesAsync();
        return groupId;
    }
}
