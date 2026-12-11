using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Graphs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers.Graphs;

[ApiController]
[Authorize]
[Route("api/app/graph-dashboard")]
public class AppGraphDashboardController : ControllerBase
{
    private readonly IGraphDashboardService _service;

    public AppGraphDashboardController(IGraphDashboardService service) => _service = service;

    [HttpGet("layout")]
    public async Task<IActionResult> GetLayout(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var items = await _service.GetEmployeeLayoutAsync(user.Id, user.IsAdmin, ct);
        return Ok(new { success = true, items });
    }

    [HttpGet("graphs")]
    public async Task<IActionResult> GetGraphs(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var items = await _service.GetEmployeeLayoutAsync(user.Id, user.IsAdmin, ct);
        return Ok(new { success = true, items });
    }
}
