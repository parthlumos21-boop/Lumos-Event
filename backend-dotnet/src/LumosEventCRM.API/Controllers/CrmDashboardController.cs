using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Dashboard;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/crm/dashboard")]
public class CrmDashboardController : ControllerBase
{
    private readonly ICrmDashboardService _service;

    public CrmDashboardController(ICrmDashboardService service)
    {
        _service = service;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] string? employeeId,
        CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var summary = await _service.GetSummaryAsync(user.Id, user.IsAdmin, from, to, employeeId, ct);
        return Ok(new { success = true, data = summary });
    }

    [HttpGet("activities")]
    public async Task<IActionResult> GetActivities(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] string? employeeId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 15,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var result = await _service.GetActivitiesAsync(user.Id, user.IsAdmin, from, to, employeeId, page, pageSize, ct);
        return Ok(new { success = true, data = result });
    }

    [HttpGet("recent-records")]
    public async Task<IActionResult> GetRecentRecords(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] string? employeeId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 15,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var result = await _service.GetRecentRecordsAsync(user.Id, user.IsAdmin, from, to, employeeId, page, pageSize, ct);
        return Ok(new { success = true, data = result });
    }
}
