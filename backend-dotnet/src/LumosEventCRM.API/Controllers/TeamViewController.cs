using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Team;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/team-view")]
public class TeamViewController : ControllerBase
{
    private readonly ITeamViewService _service;

    public TeamViewController(ITeamViewService service)
    {
        _service = service;
    }

    [HttpGet("board")]
    public async Task<IActionResult> GetBoard(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var items = await _service.GetBoardAsync(user.Id, user.IsAdmin, ct);
        return Ok(new { success = true, items });
    }

    [HttpGet("groups")]
    public async Task<IActionResult> GetGroups(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var items = await _service.GetPermittedGroupsAsync(user.Id, user.IsAdmin, ct);
        return Ok(new { success = true, items });
    }

    [HttpGet("groups/{id}/members")]
    public async Task<IActionResult> GetGroupMembers(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var items = await _service.GetGroupMembersAsync(id, user.Id, user.IsAdmin, ct);
            return Ok(new { success = true, items });
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(403, new { success = false, message = ex.Message });
        }
    }
}
