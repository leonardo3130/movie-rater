using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using MovieRaterApi.Features.Authentication.Infrastructure;
using MovieRaterApi.Features.Groups.DTOs;
using MovieRaterApi.Features.Groups.Interfaces;

namespace MovieRaterApi.Features.Groups.Controllers;

[ApiController]
[Authorize]
[Route("api/groups")]
public class GroupController : ControllerBase
{
    private readonly IInvitationService _invitationService;
    private readonly IGroupService _groupService;
    private readonly IGroupInviteLinkService _inviteLinkService;
    private readonly ICurrentUser _currentUser;

    public GroupController(
        IInvitationService invitationService,
        IGroupService groupService,
        IGroupInviteLinkService inviteLinkService,
        ICurrentUser currentUser
    )
    {
        _invitationService = invitationService;
        _groupService = groupService;
        _inviteLinkService = inviteLinkService;
        _currentUser = currentUser;
    }

    [HttpPost]
    public async Task<IActionResult> CreateGroup([FromBody] CreateGroupRequest request)
    {
        var result = await _groupService.CreateGroup(request);
        return Ok(result);
    }

    [HttpGet]
    public async Task<IActionResult> GetGroups()
    {
        var result = await _groupService.GetGroups();
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetGroup(Guid id)
    {
        var result = await _groupService.GetGroup(id);
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteGroup(Guid id)
    {
        await _groupService.DeleteGroup(id);
        return NoContent();
    }

    [HttpPatch("{id:guid}/change-name")]
    public async Task<IActionResult> ChangeGroupName(Guid id, [FromBody] CreateGroupRequest request)
    {
        var result = await _groupService.ChangeGroupName(id, request.GroupName);

        return Ok(result);
    }

    [HttpPost("{id:guid}/leave")]
    public async Task<IActionResult> LeaveGroup(Guid id)
    {
        await _groupService.LeaveGroup(id);
        return NoContent();
    }

    [HttpDelete("{id:guid}/members/{userId:guid}")]
    public async Task<IActionResult> RemoveMember(Guid id, Guid userId)
    {
        await _groupService.RemoveMember(id, userId);
        return NoContent();
    }

    [HttpPut("{id:guid}/owner")]
    public async Task<IActionResult> TransferOwnership(
        Guid id,
        [FromBody] TransferOwnershipRequestDto request
    )
    {
        await _groupService.TransferOwnership(id, request.UserId);
        return NoContent();
    }

    [HttpPost("invite")]
    public async Task<IActionResult> Invite([FromBody] InvitationRequestDto request)
    {
        var result = await _invitationService.InviteAsync(_currentUser.UserId, request);
        return Ok(result);
    }

    [HttpGet("invitations")]
    public async Task<IActionResult> GetReceivedInvitations()
    {
        var result = await _invitationService.GetReceivedAsync(_currentUser.UserId);
        return Ok(result);
    }

    [HttpPost("invitations/{invitationId:guid}/accept")]
    public async Task<IActionResult> AcceptInvitation(Guid invitationId)
    {
        var result = await _invitationService.AcceptAsync(_currentUser.UserId, invitationId);
        return Ok(result);
    }

    [HttpPost("invitations/{invitationId:guid}/decline")]
    public async Task<IActionResult> DeclineInvitation(Guid invitationId)
    {
        await _invitationService.DeclineAsync(_currentUser.UserId, invitationId);
        return NoContent();
    }

    [HttpDelete("invitations/{invitationId:guid}")]
    public async Task<IActionResult> CancelInvitation(Guid invitationId)
    {
        await _invitationService.CancelAsync(_currentUser.UserId, invitationId);
        return NoContent();
    }

    // Answers 204 when the group has no link that still works.
    [HttpGet("{id:guid}/invite-link")]
    public async Task<IActionResult> GetInviteLink(Guid id)
    {
        var result = await _inviteLinkService.GetAsync(_currentUser.UserId, id);
        return result is null ? NoContent() : Ok(result);
    }

    [HttpPost("{id:guid}/invite-link")]
    public async Task<IActionResult> CreateInviteLink(
        Guid id,
        [FromBody] CreateInviteLinkRequestDto request
    )
    {
        var result = await _inviteLinkService.CreateAsync(
            _currentUser.UserId,
            id,
            request.Regenerate
        );
        return Ok(result);
    }

    [HttpDelete("{id:guid}/invite-link")]
    public async Task<IActionResult> DisableInviteLink(Guid id)
    {
        await _inviteLinkService.DisableAsync(_currentUser.UserId, id);
        return NoContent();
    }

    // A POST, so that the token stays out of the request logs.
    [HttpPost("join/preview")]
    [AllowAnonymous]
    [EnableRateLimiting("invite-preview")]
    public async Task<IActionResult> PreviewInviteLink([FromBody] InviteLinkTokenRequestDto request)
    {
        var result = await _inviteLinkService.PreviewAsync(
            _currentUser.IsAuthenticated ? _currentUser.UserId : null,
            request.Token
        );
        return Ok(result);
    }

    [HttpPost("join")]
    public async Task<IActionResult> JoinGroup([FromBody] InviteLinkTokenRequestDto request)
    {
        var result = await _inviteLinkService.JoinAsync(_currentUser.UserId, request.Token);
        return Ok(result);
    }
}
