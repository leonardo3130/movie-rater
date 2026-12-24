using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieRaterApi.Features.Authentication.Infrastructure;
using MovieRaterApi.Features.Ratings.DTOs;
using MovieRaterApi.Features.Ratings.Interfaces;

namespace MovieRaterApi.Features.Ratings.Controllers;

[ApiController]
[Authorize]
[Route("api/tv/{tmdbId:int}/ratings")]
public class SeriesRatingsController : ControllerBase
{
    private readonly ISeriesRatingService _seriesRatingService;
    private readonly ICurrentUser _currentUser;

    public SeriesRatingsController(
        ISeriesRatingService seriesRatingService,
        ICurrentUser currentUser
    )
    {
        _seriesRatingService = seriesRatingService;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> Get(int tmdbId, CancellationToken ct)
    {
        var result = await _seriesRatingService.GetAsync(tmdbId, _currentUser.UserId, ct);
        return Ok(result);
    }

    [HttpPut]
    public async Task<IActionResult> Upsert(
        int tmdbId,
        [FromBody] UpsertSeriesRatingRequestDto request,
        CancellationToken ct
    )
    {
        var result = await _seriesRatingService.UpsertAsync(
            tmdbId,
            request,
            _currentUser.UserId,
            ct
        );
        return Ok(result);
    }

    [HttpDelete]
    public async Task<IActionResult> Delete(
        int tmdbId,
        [FromQuery] Guid? groupId,
        CancellationToken ct
    )
    {
        await _seriesRatingService.DeleteAsync(tmdbId, groupId, _currentUser.UserId, ct);
        return NoContent();
    }
}
