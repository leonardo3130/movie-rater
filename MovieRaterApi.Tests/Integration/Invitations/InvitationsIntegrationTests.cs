using System.Net;
using System.Net.Http.Json;
using FluentAssertions;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using MovieRaterApi.Data;
using MovieRaterApi.Data.Entities;
using MovieRaterApi.Features.Authentication.DTOs;
using MovieRaterApi.Features.Groups.DTOs;
using MovieRaterApi.Features.Users.DTOs;
using Testcontainers.PostgreSql;

namespace MovieRaterApi.Tests.Integration.Invitations;

public class InvitationsIntegrationTests : IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgresContainer;
    private WebApplicationFactory<Program> _factory = null!;
    private HttpClient _client = null!;
    private ApplicationDbContext _db = null!;

    public InvitationsIntegrationTests()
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

    private async Task<AuthResponseDto> RegisterUser(string username, string email, string password)
    {
        var request = new RegisterRequestDto
        {
            Username = username,
            Email = email,
            Password = password,
        };

        var response = await _client.PostAsJsonAsync("/api/auth/register", request);
        response.EnsureSuccessStatusCode();

        var result = await response.Content.ReadFromJsonAsync<AuthResponseDto>();
        return result!;
    }

    [Fact]
    public async Task Invite_ShouldReturnInvitation()
    {
        var user1 = await RegisterUser("inviter", "inviter@example.com", "Password123!");
        await RegisterUser("invitee", "invitee@example.com", "Password123!");

        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", user1.AccessToken);

        var createGroupResponse = await _client.PostAsJsonAsync(
            "/api/groups/",
            new CreateGroupRequest { GroupName = "New group" }
        );

        createGroupResponse.EnsureSuccessStatusCode();
        var group = await createGroupResponse.Content.ReadFromJsonAsync<GroupDto>();

        Assert.NotNull(group);

        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", user1.AccessToken);

        var request = new InvitationRequestDto
        {
            InviteeUsername = "invitee",
            GroupId = group.Id,
        };
        var response = await _client.PostAsJsonAsync("/api/groups/invite", request);
        response.EnsureSuccessStatusCode();

        var result = await response.Content.ReadFromJsonAsync<InvitationResponseDto>();
        result.Should().NotBeNull();
        result!.InvitationId.Should().NotBeEmpty();
    }

    [Fact]
    public async Task InvitePartner_ShouldReturn404_WhenInviterIsNotGroupMember()
    {
        var owner = await RegisterUser("owner", "owner@example.com", "Password123!");
        var attacker = await RegisterUser("attacker", "attacker@example.com", "Password123!");
        await RegisterUser("accomplice", "accomplice@example.com", "Password123!");
        var groupId = await CreateGroupAs(owner.AccessToken, "Private group");

        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", attacker.AccessToken);
        var response = await _client.PostAsJsonAsync(
            "/api/groups/invite",
            new InvitationRequestDto { InviteeUsername = "accomplice", GroupId = groupId }
        );

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task RenameAndDeleteGroup_ShouldReturn404_ForNonMembers_AndLeaveGroupIntact()
    {
        var owner = await RegisterUser("groupowner", "groupowner@example.com", "Password123!");
        var attacker = await RegisterUser("intruder", "intruder@example.com", "Password123!");
        var groupId = await CreateGroupAs(owner.AccessToken, "Movie nights");

        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", attacker.AccessToken);

        var renameResponse = await _client.PatchAsJsonAsync(
            $"/api/groups/{groupId}/change-name",
            new CreateGroupRequest { GroupName = "Hijacked" }
        );
        renameResponse.StatusCode.Should().Be(HttpStatusCode.NotFound);

        var deleteResponse = await _client.DeleteAsync($"/api/groups/{groupId}");
        deleteResponse.StatusCode.Should().Be(HttpStatusCode.NotFound);

        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", owner.AccessToken);
        var group = await _client.GetFromJsonAsync<GroupDto>($"/api/groups/{groupId}");
        group!.Name.Should().Be("Movie nights");
    }

    private async Task<Guid> CreateGroupAs(string accessToken, string name)
    {
        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);
        var response = await _client.PostAsJsonAsync(
            "/api/groups/",
            new CreateGroupRequest { GroupName = name }
        );
        response.EnsureSuccessStatusCode();
        var group = await response.Content.ReadFromJsonAsync<GroupDto>();
        return group!.Id;
    }

    [Fact]
    public async Task SuggestUsernames_ShouldReturnMatchingUsernames_ExcludingCurrentUser()
    {
        await RegisterUser("alexandra", "alexandra@example.com", "Password123!");
        await RegisterUser("alpha", "alpha@example.com", "Password123!");
        await RegisterUser("alice", "alice@example.com", "Password123!");
        var current = await RegisterUser("zoey", "zoey@example.com", "Password123!");

        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", current.AccessToken);

        var response = await _client.GetAsync("/api/users/suggest?prefix=al");

        response.EnsureSuccessStatusCode();
        var result = await response.Content.ReadFromJsonAsync<ICollection<UserSuggestionDto>>();

        result.Should().NotBeNull();
        result!.Should().HaveCount(3);
        result.Should().OnlyContain(u => u.Username != "zoey");
        result!.Select(u => u.Username).Should().BeInAscendingOrder();
    }

    [Fact]
    public async Task SuggestUsernames_ShouldReturnEmpty_WhenPrefixDoesNotMatch()
    {
        var current = await RegisterUser("zoey", "zoey@example.com", "Password123!");

        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", current.AccessToken);

        var response = await _client.GetAsync("/api/users/suggest?prefix=zzz");

        response.EnsureSuccessStatusCode();
        var result = await response.Content.ReadFromJsonAsync<ICollection<UserSuggestionDto>>();

        result.Should().BeEmpty();
    }

    [Fact]
    public async Task InvitePartner_ShouldReturn404_WhenInviteeNotFound()
    {
        var user1 = await RegisterUser("inviter2", "inviter2@example.com", "Password123!");

        _client.DefaultRequestHeaders.Authorization =
            new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", user1.AccessToken);

        var request = new InvitationRequestDto
        {
            InviteeUsername = "nonexistent",
            GroupId = Guid.NewGuid(),
        };
        var response = await _client.PostAsJsonAsync("/api/groups/invite", request);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private void Authenticate(AuthResponseDto? auth) =>
        _client.DefaultRequestHeaders.Authorization = auth is null
            ? null
            : new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", auth.AccessToken);

    private async Task<InvitationResponseDto> Invite(Guid groupId, string username)
    {
        var response = await _client.PostAsJsonAsync(
            "/api/groups/invite",
            new InvitationRequestDto { GroupId = groupId, InviteeUsername = username }
        );
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<InvitationResponseDto>())!;
    }

    private async Task<List<ReceivedInvitationDto>> Received() =>
        (await _client.GetFromJsonAsync<List<ReceivedInvitationDto>>("/api/groups/invitations"))!;

    [Fact]
    public async Task Invitation_CanBeAccepted_FromTheReceivedList()
    {
        var owner = await RegisterUser("annie", "annie@example.com", "Password123!");
        var guest = await RegisterUser("guest", "guest@example.com", "Password123!");
        var groupId = await CreateGroupAs(owner.AccessToken, "Movie nights");
        await Invite(groupId, "guest");

        Authenticate(guest);
        var invitation = (await Received()).Single();
        invitation.GroupName.Should().Be("Movie nights");
        invitation.InviterUsername.Should().Be("annie");
        invitation.MemberCount.Should().Be(1);

        var accepted = await _client.PostAsync(
            $"/api/groups/invitations/{invitation.Id}/accept",
            null
        );
        accepted.EnsureSuccessStatusCode();

        (await Received()).Should().BeEmpty();
        var group = await _client.GetFromJsonAsync<GroupDto>($"/api/groups/{groupId}");
        group!.PendingInvitations.Should().BeEmpty();
        group
            .Users.Select(u => (u.Username, u.Role))
            .Should()
            .Equal(("annie", GroupRole.Owner), ("guest", GroupRole.Member));
    }

    [Fact]
    public async Task Invitation_CanBeDeclined_AndSentAgain()
    {
        var owner = await RegisterUser("annie", "annie@example.com", "Password123!");
        var guest = await RegisterUser("guest", "guest@example.com", "Password123!");
        var groupId = await CreateGroupAs(owner.AccessToken, "Movie nights");
        var invitation = await Invite(groupId, "guest");

        Authenticate(guest);
        var declined = await _client.PostAsync(
            $"/api/groups/invitations/{invitation.InvitationId}/decline",
            null
        );
        declined.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await Received()).Should().BeEmpty();

        Authenticate(owner);
        await Invite(groupId, "guest");
        var group = await _client.GetFromJsonAsync<GroupDto>($"/api/groups/{groupId}");
        group!.PendingInvitations.Single().InviteeUsername.Should().Be("guest");
    }

    [Fact]
    public async Task InviteLink_LetsSomeoneNewRegisterAndJoin()
    {
        var owner = await RegisterUser("annie", "annie@example.com", "Password123!");
        var groupId = await CreateGroupAs(owner.AccessToken, "Movie nights");

        var none = await _client.GetAsync($"/api/groups/{groupId}/invite-link");
        none.StatusCode.Should().Be(HttpStatusCode.NoContent);
        var created = await _client.PostAsJsonAsync(
            $"/api/groups/{groupId}/invite-link",
            new CreateInviteLinkRequestDto()
        );
        var link = await created.Content.ReadFromJsonAsync<InviteLinkDto>();
        var request = new InviteLinkTokenRequestDto { Token = link!.Token };

        Authenticate(null);
        var previewResponse = await _client.PostAsJsonAsync("/api/groups/join/preview", request);
        previewResponse.EnsureSuccessStatusCode();
        var preview = await previewResponse.Content.ReadFromJsonAsync<InviteLinkPreviewDto>();
        preview!.GroupName.Should().Be("Movie nights");
        preview.InviterUsername.Should().Be("annie");
        preview.MemberCount.Should().Be(1);
        preview.JoinedGroupId.Should().BeNull();
        (await _client.PostAsJsonAsync("/api/groups/join", request))
            .StatusCode.Should()
            .Be(HttpStatusCode.Unauthorized);

        Authenticate(await RegisterUser("newbie", "newbie@example.com", "Password123!"));
        var joined = await _client.PostAsJsonAsync("/api/groups/join", request);
        joined.EnsureSuccessStatusCode();
        (await joined.Content.ReadFromJsonAsync<JoinGroupResponseDto>())!
            .GroupId.Should()
            .Be(groupId);

        // Opening the link again is harmless.
        (await _client.PostAsJsonAsync("/api/groups/join", request)).EnsureSuccessStatusCode();
        (await _db.UserGroups.CountAsync(ug => ug.GroupId == groupId)).Should().Be(2);
    }

    [Fact]
    public async Task DeleteGroup_RemovesSessionsAndRatings_AndIsForTheOwnerOnly()
    {
        var owner = await RegisterUser("annie", "annie@example.com", "Password123!");
        var guest = await RegisterUser("guest", "guest@example.com", "Password123!");
        var groupId = await CreateGroupAs(owner.AccessToken, "Movie nights");
        var now = DateTime.UtcNow;
        var movie = new Movie { Id = Guid.NewGuid(), TmdbId = 1, Title = "Movie" };
        var series = new TvSeries { Id = Guid.NewGuid(), TmdbId = 2, Title = "Series" };
        var session = new WatchSession
        {
            Id = Guid.NewGuid(),
            GroupId = groupId,
            MediaId = movie.Id,
            CreatedByUserId = owner.User.Id,
            WatchedAt = now,
        };
        _db.AddRange(
            movie,
            series,
            session,
            new Rating
            {
                Id = Guid.NewGuid(),
                WatchSessionId = session.Id,
                UserId = owner.User.Id,
                RatingValue = 8,
            },
            new MediaRating
            {
                Id = Guid.NewGuid(),
                GroupId = groupId,
                MediaId = series.Id,
                UserId = owner.User.Id,
                RatingValue = 9,
            },
            new UserGroup
            {
                Id = Guid.NewGuid(),
                GroupId = groupId,
                UserId = guest.User.Id,
            }
        );
        await _db.SaveChangesAsync();

        Authenticate(guest);
        var forbidden = await _client.DeleteAsync($"/api/groups/{groupId}");
        Authenticate(owner);
        var deleted = await _client.DeleteAsync($"/api/groups/{groupId}");

        forbidden.StatusCode.Should().Be(HttpStatusCode.Forbidden);
        deleted.StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await _db.Groups.CountAsync()).Should().Be(0);
        (await _db.WatchSessions.CountAsync()).Should().Be(0);
        (await _db.Ratings.CountAsync()).Should().Be(0);
        (await _db.MediaRatings.CountAsync()).Should().Be(0);
        (await _db.Media.CountAsync()).Should().Be(2);
    }
}
