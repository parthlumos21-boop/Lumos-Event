using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Remarks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/remarks")]
public class RemarksController : ControllerBase
{
    private readonly IRemarkService _remarkService;

    public RemarksController(IRemarkService remarkService)
    {
        _remarkService = remarkService;
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRemarkRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _remarkService.CreateRemarkAsync(req, user.Id, user.Name, user.Email, ct);
            return StatusCode(201, new { success = true, data = dto });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
    }

    [HttpGet("account/{accountId}")]
    public async Task<IActionResult> GetAccountRemarks(
        string accountId,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 15,
        CancellationToken ct = default)
    {
        var res = await _remarkService.GetAccountRemarksAsync(accountId, page, limit, ct);
        return Ok(new { success = true, data = res });
    }

    [HttpGet("deal/{dealId}")]
    public async Task<IActionResult> GetDealRemarks(
        string dealId,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 15,
        CancellationToken ct = default)
    {
        var res = await _remarkService.GetDealRemarksAsync(dealId, page, limit, ct);
        return Ok(new { success = true, data = res });
    }

    [HttpPut("{remarkId}")]
    public async Task<IActionResult> Update(string remarkId, [FromBody] UpdateRemarkRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _remarkService.UpdateRemarkAsync(remarkId, req, user.Id, user.IsAdmin, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
