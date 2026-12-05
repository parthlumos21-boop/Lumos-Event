using LumosEventCRM.API.Security;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Services;
using LumosEventCRM.Infrastructure.Services.Quotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/quotations")]
[Route("api/v1/admin/quotations")]
[Route("api/v1/user/quotations")]
public class QuotationsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IQuotationContextService _contextService;
    private readonly IQuotationService _quotationService;
    private readonly IQuotationAttachmentService _attachmentService;
    private readonly ICrmQuotationPdfService _pdfService;
    private readonly IWebHostEnvironment _env;

    public QuotationsController(
        AppDbContext db,
        IQuotationContextService contextService,
        IQuotationService quotationService,
        IQuotationAttachmentService attachmentService,
        ICrmQuotationPdfService pdfService,
        IWebHostEnvironment env)
    {
        _db = db;
        _contextService = contextService;
        _quotationService = quotationService;
        _attachmentService = attachmentService;
        _pdfService = pdfService;
        _env = env;
    }

    [HttpPost("context")]
    public async Task<IActionResult> ResolveContext([FromBody] QuotationContextRequest req, CancellationToken ct)
    {
        var result = await _contextService.ResolveContextAsync(req, ct);
        return Ok(new { success = true, data = result });
    }

    [HttpGet("{id}/revision-context")]
    public async Task<IActionResult> GetRevisionContext(string id, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var ctx = await _contextService.GetRevisionContextAsync(id, ct);
        if (ctx is null)
            return NotFound(new { success = false, message = "Quotation not found." });

        return Ok(new { success = true, data = ctx });
    }

    [HttpGet]
    public async Task<IActionResult> List(
        [FromQuery] string? entityType,
        [FromQuery] string? entityId,
        CancellationToken ct)
    {
        var items = await _quotationService.ListAsync(entityType, entityId, ct);
        return Ok(new { success = true, count = items.Count, items, data = items });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var dto = await _quotationService.GetByIdAsync(id, ct);
        if (dto is null)
            return NotFound(new { success = false, message = "Quotation not found." });

        return Ok(new { success = true, data = dto });
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin)
            return Forbid();

        try
        {
            await _quotationService.DeleteAsync(id, user.Id, user.IsAdmin, ct);
            return Ok(new { success = true, message = "Quotation deleted." });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpPost("{id}/clone")]
    public async Task<IActionResult> Clone(string id, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var user = User.ToCurrentUser();
        try
        {
            var dto = await _quotationService.CloneAsync(id, user.Id, user.Name, user.Email, ct);
            return StatusCode(201, new { success = true, data = dto });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
    }

    [HttpGet("{id}/pdf")]
    public async Task<IActionResult> DownloadPdf(string id, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var dto = await _quotationService.GetByIdAsync(id, ct);
        if (dto is null)
            return NotFound(new { success = false, message = "Quotation not found." });

        var pdfEntity = new CrmQuotationEntity
        {
            Id = dto.Id,
            QuotationNumber = dto.QuotationNumber,
            EntityType = dto.EntityType,
            EntityId = dto.EntityId,
            CustomerName = dto.CustomerName,
            ProjectName = dto.ProjectName,
            SubTotal = (double)dto.SubTotal,
            TaxPercent = (double)dto.TaxPercent,
            TaxAmount = (double)dto.TaxAmount,
            TotalAmount = (double)dto.TotalAmount,
            ValidUntil = dto.ValidUntil,
            Notes = dto.Notes,
            Status = dto.Status,
            CreatedAt = dto.CreatedAt,
            Items = (dto.LineItems ?? Array.Empty<QuotationLineItemDto>()).Select(li => new CrmQuotationItem
            {
                Description = li.Description,
                Quantity = (double)li.Quantity,
                UnitPrice = (double)li.UnitPrice,
                Amount = (double)(li.Quantity * li.UnitPrice - li.Discount)
            }).ToList()
        };

        var bytes = _pdfService.GenerateQuotationPdf(pdfEntity);
        var safeFileName = $"{dto.QuotationNumber.Replace('/', '-')}.pdf";
        return File(bytes, "application/pdf", safeFileName);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SaveQuotationRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        try
        {
            var dto = await _quotationService.CreateAsync(req, user.Id, user.Name, user.Email, ct);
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
    public async Task<IActionResult> Update(string id, [FromBody] SaveQuotationRequest req, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        try
        {
            var dto = await _quotationService.UpdateAsync(id, req, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { success = false, message = "Quotation not found." });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }

    [HttpGet("{id}/revisions")]
    public async Task<IActionResult> GetRevisions(string id, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var revisions = await _quotationService.GetRevisionsAsync(id, ct);
        return Ok(new { success = true, count = revisions.Count, items = revisions, data = revisions });
    }

    [HttpPost("{id}/revisions")]
    public async Task<IActionResult> CreateRevision(string id, [FromBody] CreateRevisionRequest req, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var user = User.ToCurrentUser();
        try
        {
            var dto = await _quotationService.CreateRevisionAsync(id, req, user.Id, user.Name, user.Email, ct);
            return StatusCode(201, new { success = true, data = dto });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { success = false, message = "Quotation not found." });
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

    [HttpPost("{id}/revisions/{revisionId}/approve")]
    public async Task<IActionResult> ApproveRevision(
        string id,
        string revisionId,
        [FromBody] RevisionApprovalRequest? req,
        CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var user = User.ToCurrentUser();
        try
        {
            var dto = await _quotationService.ApproveRevisionAsync(id, revisionId, user.Id, user.Name, req?.Remarks, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { success = false, message = "Revision not found." });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }

    [HttpPost("{id}/revisions/{revisionId}/reject")]
    public async Task<IActionResult> RejectRevision(
        string id,
        string revisionId,
        [FromBody] RevisionApprovalRequest? req,
        CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var user = User.ToCurrentUser();
        try
        {
            var dto = await _quotationService.RejectRevisionAsync(id, revisionId, user.Id, user.Name, req?.Remarks, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { success = false, message = "Revision not found." });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateQuotationStatusRequest req, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        if (string.IsNullOrWhiteSpace(req.Status))
            return BadRequest(new { success = false, message = "Status is required." });

        try
        {
            var dto = await _quotationService.UpdateStatusAsync(id, req.Status, ct);
            return Ok(new { success = true, data = dto });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { success = false, message = "Quotation not found." });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { success = false, message = ex.Message });
        }
    }

    [HttpGet("{id}/revisions/{revisionId}")]
    public async Task<IActionResult> GetRevisionSnapshot(string id, string revisionId, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var rev = await _db.QuotationRevisions.AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == revisionId || (r.QuotationId == revisionId && r.ParentQuotationId == id), ct);

        var targetQuotationId = rev?.QuotationId ?? id;
        var dto = await _quotationService.GetByIdAsync(targetQuotationId, ct);
        if (dto is null)
            return NotFound(new { success = false, message = "Revision snapshot not found." });

        var attachments = await _attachmentService.ListAsync(targetQuotationId, rev?.Id, ct);
        return Ok(new { success = true, data = new { quotation = dto, revision = rev, attachments } });
    }

    [HttpGet("{id}/attachments")]
    public async Task<IActionResult> ListAttachments(string id, [FromQuery] string? revisionId, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var items = await _attachmentService.ListAsync(id, revisionId, ct);
        return Ok(new { success = true, items, data = items });
    }

    [HttpPost("{id}/attachments")]
    [RequestSizeLimit(10 * 1024 * 1024)]
    public async Task<IActionResult> UploadAttachment(
        string id,
        [FromForm] IFormFile file,
        [FromForm] string? revisionId,
        CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        if (file is null || file.Length == 0)
            return BadRequest(new { success = false, message = "A non-empty file is required." });

        var user = User.ToCurrentUser();
        if (user is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        try
        {
            await using var stream = file.OpenReadStream();
            var dto = await _attachmentService.UploadAsync(
                id,
                revisionId,
                file.FileName,
                file.ContentType,
                file.Length,
                stream,
                _env.ContentRootPath,
                user.Id,
                user.Name,
                ct);
            return StatusCode(201, new { success = true, data = dto });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpDelete("{id}/attachments/{attachmentId}")]
    public async Task<IActionResult> DeleteAttachment(string id, string attachmentId, CancellationToken ct)
    {
        if (!await CanAccessQuotationAsync(id, ct))
            return Forbid();

        var user = User.ToCurrentUser();
        if (user is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        try
        {
            var deleted = await _attachmentService.DeleteAsync(id, attachmentId, user.Id, user.IsAdmin, ct);
            if (!deleted)
                return NotFound(new { success = false, message = "Attachment not found." });
            return Ok(new { success = true, message = "Attachment deleted." });
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    private async Task<bool> CanAccessQuotationAsync(string quotationId, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (user.IsAdmin) return true;

        var q = await _db.CrmQuotations.AsNoTracking()
            .Where(x => x.Id == quotationId)
            .Select(x => new { x.CreatedBy, x.QuotationContext, x.EntityId, x.CustomerId, x.DealId })
            .FirstOrDefaultAsync(ct);

        if (q is null) return true; // Let NotFound return 404
        if (q.CreatedBy == user.Id) return true;

        if (!string.IsNullOrWhiteSpace(q.DealId))
        {
            var ownsDeal = await _db.Deals.AsNoTracking()
                .AnyAsync(d => d.Id == q.DealId && (d.OwnerUserId == user.Id || d.CreatedBy == user.Id), ct);
            if (ownsDeal) return true;
        }

        var leadId = q.CustomerId ?? (q.QuotationContext == "account" ? q.EntityId : null);
        if (!string.IsNullOrWhiteSpace(leadId))
        {
            var ownsLead = await _db.Leads.AsNoTracking()
                .AnyAsync(l => l.Id == leadId && !l.IsDeleted && (l.OwnerUserId == user.Id || l.CreatedBy == user.Id), ct);
            if (ownsLead) return true;
        }

        return false;
    }
}
