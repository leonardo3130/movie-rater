using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MovieRaterApi.Features.Authentication.Infrastructure;
using MovieRaterApi.Features.Ratings.DTOs;
using MovieRaterApi.Features.Ratings.Interfaces;

namespace MovieRaterApi.Features.Ratings.Controllers;

[ApiController]
[Authorize]
[Route("api/ratings")]
public class RatedItemsController : ControllerBase
{
    private readonly IRatedItemService _ratedItemService;
    private readonly ICurrentUser _currentUser;

    public RatedItemsController(IRatedItemService ratedItemService, ICurrentUser currentUser)
    {
        _ratedItemService = ratedItemService;
        _currentUser = currentUser;
    }

    [HttpGet]
    public async Task<IActionResult> Get(
        [FromQuery] RatedItemsQueryDto query,
        CancellationToken ct
    )
    {
        var result = await _ratedItemService.GetAsync(query, _currentUser.UserId, ct);
        return Ok(result);
    }
}
