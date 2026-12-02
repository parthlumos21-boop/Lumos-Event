using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Quotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/quotations/accounts/{quotationId}/revisions")]
public class AccountQuotationRevisionsController : ControllerBase
{
    private readonly IAccountRevisionService _revisionService;

    public AccountQuotationRevisionsController(IAccountRevisionService revisionService)
    {
        _revisionService = revisionService;
    }

    [HttpGet]
    public async Task<IActionResult> GetHistory(string quotationId, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var res = await _revisionService.GetHistoryAsync(quotationId, user.Id, user.IsAdmin, ct);
            if (res is null)
                return NotFound(new { success = false, message = "Account quotation not found." });

            return Ok(new { success = true, data = res });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
