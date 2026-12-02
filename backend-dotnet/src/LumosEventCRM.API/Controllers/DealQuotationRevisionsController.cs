using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Quotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/quotations/deals/{quotationId}/revisions")]
public class DealQuotationRevisionsController : ControllerBase
{
    private readonly IDealRevisionService _revisionService;

    public DealQuotationRevisionsController(IDealRevisionService revisionService)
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
                return NotFound(new { success = false, message = "Deal quotation not found." });

            return Ok(new { success = true, data = res });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }
}
