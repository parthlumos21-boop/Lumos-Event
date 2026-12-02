using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Quotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/quotations/accounts")]
public class AccountQuotationsController : ControllerBase
{
    private readonly IAccountQuotationQueryService _queryService;

    public AccountQuotationsController(IAccountQuotationQueryService queryService)
    {
        _queryService = queryService;
    }

    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] string? sortBy,
        [FromQuery] string? sortDir,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 20,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var res = await _queryService.ListAsync(
            new QuotationListRequest(search, status, sortBy, sortDir, page, limit),
            user.Id,
            user.IsAdmin,
            ct);
        return Ok(new { success = true, data = res });
    }
}
