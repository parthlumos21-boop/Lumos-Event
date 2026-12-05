using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.TableViews;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/user/deals/table-views")]
[Route("api/deals/table-views")]
public class UserDealsTableViewsController : ControllerBase
{
    private const string ModuleKey = "deals";
    private const string Scope = "user";
    private readonly ITableViewService _service;

    public UserDealsTableViewsController(ITableViewService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var items = await _service.ListAsync(user.Id, ModuleKey, Scope, ct);
        return Ok(new { success = true, items, data = items });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SaveTableViewRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _service.CreateAsync(user.Id, ModuleKey, Scope, req, ct);
            return StatusCode(201, new { success = true, data = dto });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] SaveTableViewRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _service.UpdateAsync(id, user.Id, ModuleKey, Scope, req, ct);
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
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            await _service.DeleteAsync(id, user.Id, ModuleKey, Scope, ct);
            return Ok(new { success = true, message = "View deleted." });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
    }

    [HttpPut("{id}/default")]
    public async Task<IActionResult> SetDefault(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _service.SetDefaultAsync(id, user.Id, ModuleKey, Scope, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
    }
}
