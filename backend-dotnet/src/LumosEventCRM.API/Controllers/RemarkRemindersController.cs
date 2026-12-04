using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Remarks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/reminders")]
public class RemarkRemindersController : ControllerBase
{
    private readonly IRemarkReminderService _reminderService;

    public RemarkRemindersController(IRemarkReminderService reminderService)
    {
        _reminderService = reminderService;
    }

    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] string? entityType,
        [FromQuery] string? entityId,
        CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var items = await _reminderService.GetRemindersAsync(user.Id, user.IsAdmin, entityType, entityId, ct);
        return Ok(new { success = true, count = items.Count, items, data = items });
    }

    [HttpPut("{reminderId}")]
    public async Task<IActionResult> Update(string reminderId, [FromBody] ReminderRequest req, CancellationToken ct)
    {
        try
        {
            var dto = await _reminderService.UpdateReminderAsync(reminderId, req, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
    }

    [HttpPut("{reminderId}/complete")]
    public async Task<IActionResult> Complete(string reminderId, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _reminderService.CompleteReminderAsync(reminderId, user.Id, user.Name, user.Email, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
    }
}
