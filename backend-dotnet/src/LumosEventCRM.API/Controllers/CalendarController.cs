using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Calendar;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/calendar")]
public class CalendarController : ControllerBase
{
    private readonly ICalendarService _service;

    public CalendarController(ICalendarService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] string? sourceModule,
        [FromQuery] string? status,
        [FromQuery] string? search,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var start = startDate ?? DateTime.UtcNow.Date.AddDays(-15);
        var end = endDate ?? DateTime.UtcNow.Date.AddDays(30);
        var items = await _service.GetItemsAsync(user.Id, user.IsAdmin, start, end, sourceModule, status, search, ct);
        return Ok(new { success = true, items });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCalendarReminderRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var created = await _service.CreateAsync(user.Id, user.Name, user.Email, req, ct);
            return StatusCode(201, new { success = true, data = created });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateCalendarStatusRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            await _service.UpdateStatusAsync(id, user.Id, user.IsAdmin, req.Status, ct);
            return Ok(new { success = true });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (UnauthorizedAccessException ex)
        {
            return StatusCode(403, new { success = false, message = ex.Message });
        }
    }
}
