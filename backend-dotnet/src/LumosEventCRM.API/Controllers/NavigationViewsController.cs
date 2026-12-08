using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Navigation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/navigation-views")]
public class NavigationViewsController : ControllerBase
{
    private readonly INavigationViewService _service;

    public NavigationViewsController(INavigationViewService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> ListForCurrentUser(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var items = await _service.ListForRoleAsync(user.Role, ct);
        return Ok(new { success = true, items, data = items });
    }

    [HttpGet("all")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> ListAll(CancellationToken ct)
    {
        var items = await _service.ListAllAsync(ct);
        return Ok(new { success = true, items, data = items });
    }

    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Create([FromBody] SaveNavigationViewRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _service.CreateAsync(user.Id, user.Name, user.Email, req, ct);
            return StatusCode(201, new { success = true, data = dto });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Update(string id, [FromBody] SaveNavigationViewRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _service.UpdateAsync(id, user.Id, req, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpPut("reorder")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Reorder([FromBody] IReadOnlyList<ReorderNavigationItem> items, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        await _service.ReorderAsync(items, user.Id, ct);
        return Ok(new { success = true });
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(string id, CancellationToken ct)
    {
        try
        {
            await _service.DeleteAsync(id, ct);
            return Ok(new { success = true });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }
}
