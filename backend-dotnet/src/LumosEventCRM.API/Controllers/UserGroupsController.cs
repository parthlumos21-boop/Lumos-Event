using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Team;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize(Roles = "admin")]
[Route("api/user-groups")]
public class UserGroupsController : ControllerBase
{
    private readonly IUserGroupService _service;

    public UserGroupsController(IUserGroupService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] string? search,
        [FromQuery] int? companyId,
        [FromQuery] string? role,
        [FromQuery] string? memberRange,
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        var (items, total) = await _service.ListAsync(search, companyId, role, memberRange, status, page, pageSize, ct);
        return Ok(new { success = true, items, total, page, pageSize });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id, CancellationToken ct)
    {
        var item = await _service.GetByIdAsync(id, ct);
        return item is null ? NotFound(new { success = false, message = "Group not found." }) : Ok(new { success = true, data = item });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SaveUserGroupRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var created = await _service.CreateAsync(user.Id, req, ct);
            return StatusCode(201, new { success = true, data = created });
        }
        catch (ArgumentException ex) { return BadRequest(new { success = false, message = ex.Message }); }
        catch (InvalidOperationException ex) { return Conflict(new { success = false, message = ex.Message }); }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] SaveUserGroupRequest req, CancellationToken ct)
    {
        try
        {
            var updated = await _service.UpdateAsync(id, req, ct);
            return Ok(new { success = true, data = updated });
        }
        catch (KeyNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
        catch (ArgumentException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpGet("{id}/members")]
    public async Task<IActionResult> GetMembers(string id, CancellationToken ct)
    {
        var items = await _service.GetMembersAsync(id, ct);
        return Ok(new { success = true, items });
    }

    [HttpPost("{id}/members")]
    public async Task<IActionResult> AddMembers(string id, [FromBody] AddMembersRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            await _service.AddMembersAsync(id, user.Id, req.UserIds, ct);
            return Ok(new { success = true });
        }
        catch (KeyNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
    }

    [HttpDelete("{id}/members/{userId}")]
    public async Task<IActionResult> RemoveMember(string id, string userId, CancellationToken ct)
    {
        try
        {
            await _service.RemoveMemberAsync(id, userId, ct);
            return Ok(new { success = true });
        }
        catch (KeyNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateGroupStatusRequest req, CancellationToken ct)
    {
        try
        {
            await _service.UpdateStatusAsync(id, req.Status, ct);
            return Ok(new { success = true });
        }
        catch (KeyNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
    }
}
