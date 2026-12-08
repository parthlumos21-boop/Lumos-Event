using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.CommunicationActivities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/v1/communication-activities")]
public class CommunicationActivitiesController : ControllerBase
{
    private readonly ICommunicationActivityService _service;

    public CommunicationActivitiesController(ICommunicationActivityService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] string? search,
        [FromQuery] string? category,
        [FromQuery] string? entityType,
        [FromQuery] string? employeeId,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] DateTime? cursor,
        [FromQuery] int limit = 20,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var result = await _service.ListAsync(
            user.Id,
            user.IsAdmin,
            search,
            category,
            entityType,
            employeeId,
            fromDate,
            toDate,
            cursor,
            limit,
            ct);

        return Ok(new { success = true, items = result.Items, nextCursor = result.NextCursor, hasMore = result.HasMore });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var item = await _service.GetByIdAsync(id, user.Id, user.IsAdmin, ct);
        if (item == null) return NotFound(new { success = false, message = "Communication activity not found." });
        return Ok(new { success = true, item });
    }

    [HttpGet("{id}/thread")]
    public async Task<IActionResult> GetThread(string id, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var thread = await _service.GetThreadAsync(id, user.Id, user.IsAdmin, ct);
        if (thread == null) return NotFound(new { success = false, message = "Communication thread not found." });
        return Ok(new { success = true, root = thread.Root, replies = thread.Replies });
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateCommunicationActivityRequest request,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var (item, error) = await _service.CreateAsync(user.Id, request, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return StatusCode(201, new { success = true, item });
    }

    [HttpPost("{id}/replies")]
    public async Task<IActionResult> Reply(
        string id,
        [FromBody] CreateCommunicationReplyRequest request,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var (item, error, statusCode) = await _service.ReplyAsync(id, user.Id, user.IsAdmin, request, ct);
        if (error != null) return StatusCode(statusCode, new { success = false, message = error });
        return StatusCode(201, new { success = true, item });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var (success, statusCode) = await _service.DeleteAsync(id, user.Id, user.IsAdmin, ct);
        if (!success) return StatusCode(statusCode, new { success = false, message = "Unable to delete communication activity." });
        return Ok(new { success = true });
    }
}
