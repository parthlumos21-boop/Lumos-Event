using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Graphs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers.Graphs;

[ApiController]
[Authorize]
[Route("api/admin/graph-dashboard")]
public class AdminGraphDashboardController : ControllerBase
{
    private readonly IGraphDashboardService _service;

    public AdminGraphDashboardController(IGraphDashboardService service) => _service = service;

    [HttpGet("available")]
    public async Task<IActionResult> Available(
        [FromQuery] string? search,
        [FromQuery] string? dataSource,
        [FromQuery] string? chartType,
        CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var items = await _service.GetAvailableGraphsAsync(search, dataSource, chartType, ct);
        return Ok(new { success = true, items });
    }

    [HttpGet("layout")]
    public async Task<IActionResult> GetLayout([FromQuery] string audienceUserId = "ALL", CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var items = await _service.GetAdminLayoutAsync(audienceUserId, ct);
        return Ok(new { success = true, items });
    }

    [HttpPut("layout")]
    public async Task<IActionResult> SaveLayout([FromBody] SaveDashboardLayoutRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var (items, error) = await _service.SaveAdminLayoutAsync(req, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return Ok(new { success = true, items });
    }
}
