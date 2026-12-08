using System.Text.Json;
using LumosEventCRM.API.Security;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using LumosEventCRM.Infrastructure.Services;
using LumosEventCRM.Infrastructure.Services.Quotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/sales-crm")]
public class CrmSharedController : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };
    private readonly AppDbContext _db;
    private readonly ICrmQuotationPdfService _quotationPdfService;
    private readonly IQuotationService _quotationService;

    public CrmSharedController(
        AppDbContext db,
        ICrmQuotationPdfService quotationPdfService,
        IQuotationService quotationService)
    {
        _db = db;
        _quotationPdfService = quotationPdfService;
        _quotationService = quotationService;
    }

    [HttpGet("customers/search")]
    public async Task<IActionResult> SearchCustomers([FromQuery] string? q, CancellationToken ct)
    {
        var search = string.IsNullOrWhiteSpace(q) ? null : q.Trim().ToLower();

        IQueryable<PgLeadAccount> leadQuery = _db.Leads.AsNoTracking().Where(x => !x.IsDeleted);
        if (search is not null)
        {
            leadQuery = leadQuery.Where(x =>
                x.AccountName.ToLower().Contains(search) ||
                (x.CustomerName != null && x.CustomerName.ToLower().Contains(search)) ||
                (x.AccountNumber != null && x.AccountNumber.ToLower().Contains(search)) ||
                (x.ProjectName != null && x.ProjectName.ToLower().Contains(search)) ||
                (x.ContactMobile != null && x.ContactMobile.ToLower().Contains(search)));
        }

        IQueryable<PgDeal> dealQuery = _db.Deals.AsNoTracking();
        if (search is not null)
        {
            dealQuery = dealQuery.Where(x =>
                x.DealName.ToLower().Contains(search) ||
                (x.LinkedAccountName != null && x.LinkedAccountName.ToLower().Contains(search)) ||
                (x.CustomerName != null && x.CustomerName.ToLower().Contains(search)) ||
                (x.DealNumber != null && x.DealNumber.ToLower().Contains(search)) ||
                (x.AccountNumber != null && x.AccountNumber.ToLower().Contains(search)) ||
                (x.ProjectName != null && x.ProjectName.ToLower().Contains(search)) ||
                (x.ContactMobile != null && x.ContactMobile.ToLower().Contains(search)));
        }

        var leads = await leadQuery.OrderByDescending(x => x.UpdatedAt).Take(15).ToListAsync(ct);
        var deals = await dealQuery.OrderByDescending(x => x.UpdatedAt).Take(15).ToListAsync(ct);

        var items = new List<object>(leads.Count + deals.Count);
        items.AddRange(leads.Select(a => (object)new
        {
            sourceType = "lead",
            sourceId = a.Id,
            customerStatus = a.Status,
            accountName = a.AccountName,
            accountNumber = a.AccountNumber ?? a.AccountNo?.ToString(),
            dealNumber = (string?)null,
            customerName = a.CustomerName ?? a.AccountName,
            projectName = a.ProjectName,
            customerOwner = a.AccountOwner,
            customerCategory = a.AccountCategory ?? a.CustomerType ?? a.VerticalName,
            prefill = new
            {
                address = a.Address,
                city = a.City,
                state = a.State,
                industryType = a.IndustryType,
                productCategory = a.ProductCategory,
                consultantName = a.ConsultantName,
                pmcName = a.PmcName,
                gstin = a.Gstin,
                projectName = a.ProjectName,
                dealType = a.ProjectType,
                dealOwner = a.AccountOwner,
                contactPerson = a.ContactPerson,
                designation = a.Designation,
                contactEmail = a.ContactEmail,
                contactMobile = a.ContactMobile,
                secondaryPhone = a.SecondaryPhone
            }
        }));
        items.AddRange(deals.Select(d => (object)new
        {
            sourceType = "deal",
            sourceId = d.Id,
            customerStatus = d.Status,
            accountName = d.LinkedAccountName ?? d.DealName ?? d.CustomerName,
            accountNumber = d.LinkedAccountNumber ?? d.AccountNumber,
            dealNumber = d.DealNumber,
            customerName = d.CustomerName ?? d.LinkedAccountName ?? d.DealName,
            projectName = d.ProjectName,
            customerOwner = d.DealOwner,
            customerCategory = d.ProductCategory ?? d.DealType,
            prefill = new
            {
                address = d.Address,
                city = d.City,
                state = d.State,
                productCategory = d.ProductCategory,
                consultantName = d.ConsultantName,
                pmcName = d.PmcName,
                gstin = d.Gstin,
                projectName = d.ProjectName,
                dealType = d.DealType,
                dealOwner = d.DealOwner,
                contactPerson = d.ContactPerson,
                designation = d.Designation,
                contactEmail = d.ContactEmail,
                contactMobile = d.ContactMobile,
                secondaryPhone = d.SecondaryPhone
            }
        }));

        return Ok(new { success = true, items, data = items });
    }

    [HttpGet("users/options")]
    public async Task<IActionResult> GetUserOptions(CancellationToken ct)
    {
        var items = await _db.Users.AsNoTracking()
            .OrderBy(x => x.Name)
            .Select(u => new
            {
                _id = u.Id,
                id = u.Id,
                name = u.Name,
                email = u.Email,
                role = u.Role,
                department = u.Department,
                ownerCode = u.OwnerCode
            })
            .ToListAsync(ct);

        return Ok(new
        {
            success = true,
            items,
            data = items
        });
    }

    [HttpPost("mail/send")]
    public async Task<IActionResult> LogSentMail([FromBody] JsonElement body, CancellationToken ct)
    {
        var entityType = GetString(body, "entityType") ?? "account";
        var entityId = GetString(body, "entityId");
        var to = GetString(body, "to") ?? string.Empty;
        var subject = GetString(body, "subject") ?? "CRM Email";
        var mailBody = GetString(body, "body") ?? string.Empty;

        if (string.IsNullOrWhiteSpace(entityId))
            return BadRequest(new { success = false, message = "Valid entityId is required." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var activity = new PgCrmActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = entityType,
            EntityId = entityId,
            Tab = "mail",
            Title = $"Email sent: {subject}",
            Notes = $"To: {to}\n\n{mailBody}",
            CreatedBy = user.Id,
            CreatedByName = user.Name,
            CreatedByEmail = user.Email,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.CrmActivities.Add(activity);
        await _db.SaveChangesAsync(ct);

        return StatusCode(201, new { success = true, message = "Email logged to activity timeline.", data = MapActivity(activity) });
    }

    [HttpGet("activities")]
    [HttpGet("activities/{entityType}/{entityId}")]
    public async Task<IActionResult> GetActivities(
        string entityType,
        string entityId,
        [FromQuery] string? tab,
        [FromQuery] string? activityType,
        [FromQuery] DateTime? fromDate,
        [FromQuery] DateTime? toDate,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(entityId))
            return BadRequest(new { success = false, message = "Valid entityId is required." });

        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize <= 0 ? 20 : pageSize, 1, 100);

        IQueryable<PgCrmActivity> q = _db.CrmActivities.AsNoTracking()
            .Where(x => x.EntityType == entityType && x.EntityId == entityId);

        if (!string.IsNullOrWhiteSpace(tab) && tab != "all")
        {
            if (tab == "system")
                q = q.Where(x => x.Tab == "system" || x.Tab == "mail");
            else
                q = q.Where(x => x.Tab == tab);
        }

        if (!string.IsNullOrWhiteSpace(activityType) && activityType != "all")
        {
            var t = activityType.Trim().ToLowerInvariant();
            q = t switch
            {
                "status_changed" => q.Where(x => x.Title.ToLower().Contains("status")),
                "owner_changed" => q.Where(x => x.Title.ToLower().Contains("owner") || x.Title.ToLower().Contains("reassign")),
                "po_converted" => q.Where(x => x.Title.ToLower().Contains("po") || (x.Notes != null && x.Notes.ToLower().Contains("convert_to_po"))),
                "quotation_generated" => q.Where(x => x.Title.ToLower().Contains("quotation")),
                "deal_created" => q.Where(x => x.Title.ToLower().Contains("created")),
                "deal_updated" => q.Where(x => x.Title.ToLower().Contains("updated")),
                "remark_added" => q.Where(x => x.Title.ToLower().Contains("remark") || x.Tab == "general"),
                "document_uploaded" => q.Where(x => x.Title.ToLower().Contains("document") || x.Title.ToLower().Contains("attachment")),
                _ => q
            };
        }

        if (fromDate.HasValue)
        {
            var from = DateTime.SpecifyKind(fromDate.Value.Date, DateTimeKind.Utc);
            q = q.Where(x => x.CreatedAt >= from);
        }
        if (toDate.HasValue)
        {
            var to = DateTime.SpecifyKind(toDate.Value.Date.AddDays(1), DateTimeKind.Utc);
            q = q.Where(x => x.CreatedAt < to);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            q = q.Where(x =>
                x.Title.ToLower().Contains(s) ||
                (x.Notes != null && x.Notes.ToLower().Contains(s)) ||
                (x.CreatedByName != null && x.CreatedByName.ToLower().Contains(s)));
        }

        var total = await q.LongCountAsync(ct);
        var items = await q
            .OrderByDescending(x => x.CreatedAt)
            .ThenByDescending(x => x.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        var mapped = items.Select(MapActivity).ToList();
        var totalPages = (int)Math.Ceiling(total / (double)pageSize);
        return Ok(new
        {
            success = true,
            count = mapped.Count,
            total,
            page,
            pageSize,
            totalPages,
            hasMore = page < totalPages,
            items = mapped,
            data = mapped
        });
    }

    [HttpPost("activities")]
    public async Task<IActionResult> CreateActivity([FromBody] JsonElement body, CancellationToken ct)
    {
        var entityType = GetString(body, "entityType") ?? "account";
        var entityId = GetString(body, "entityId");
        var title = GetString(body, "title");

        if (string.IsNullOrWhiteSpace(entityId) || string.IsNullOrWhiteSpace(title))
            return BadRequest(new { success = false, message = "Valid entityId and title are required." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var entity = new PgCrmActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = entityType,
            EntityId = entityId,
            Tab = GetString(body, "tab") ?? "general",
            Title = title.Trim(),
            Notes = GetString(body, "notes"),
            FollowUpDate = GetDateTime(body, "followUpDate"),
            FollowUpStatus = GetString(body, "followUpStatus") ?? "Pending",
            AssignedTo = GetString(body, "assignedTo"),
            CreatedBy = user.Id,
            CreatedByName = user.Name,
            CreatedByEmail = user.Email,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.CrmActivities.Add(entity);
        await _db.SaveChangesAsync(ct);
        return StatusCode(201, new { success = true, data = MapActivity(entity) });
    }

    [HttpGet("quotations")]
    [HttpGet("quotations/{entityType}/{entityId}")]
    public async Task<IActionResult> GetQuotations(string? entityType, string? entityId, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(entityId))
            return BadRequest(new { success = false, message = "Valid entityId is required." });

        var items = await _quotationService.ListAsync(entityType, entityId, ct);
        return Ok(new { success = true, count = items.Count, items, data = items });
    }

    [HttpPost("quotations")]
    public async Task<IActionResult> CreateQuotation([FromBody] SaveQuotationRequest req, CancellationToken ct)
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

    [HttpGet("quotations/{id}/pdf")]
    public async Task<IActionResult> DownloadQuotationPdf(string id, CancellationToken ct)
    {
        var q = await _db.CrmQuotations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (q is null)
            return NotFound(new { success = false, message = "Quotation not found." });

        var domainQt = new CrmQuotationEntity
        {
            Id = q.Id,
            QuotationNumber = q.QuotationNumber,
            EntityType = q.EntityType,
            EntityId = q.EntityId,
            CustomerName = q.CustomerName,
            ProjectName = q.ProjectName,
            Items = JsonSerializer.Deserialize<List<CrmQuotationItem>>(q.ItemsJson, JsonOpts) ?? new(),
            SubTotal = q.SubTotal,
            TaxPercent = q.TaxPercent,
            TaxAmount = q.TaxAmount,
            TotalAmount = q.TotalAmount,
            ValidUntil = q.ValidUntil,
            Notes = q.Notes,
            Status = q.Status,
            CreatedAt = q.CreatedAt,
            UpdatedAt = q.UpdatedAt
        };

        var pdfBytes = _quotationPdfService.GenerateQuotationPdf(domainQt);
        return File(pdfBytes, "application/pdf", $"{q.QuotationNumber}.pdf");
    }

    [HttpGet("reminders")]
    public async Task<IActionResult> GetReminders([FromQuery] string entityType, [FromQuery] string entityId, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(entityId))
            return BadRequest(new { success = false, message = "Valid entityId is required." });

        var items = await _db.CrmReminders.AsNoTracking()
            .Where(x => x.EntityType == entityType && x.EntityId == entityId)
            .OrderBy(x => x.RemindAt)
            .ToListAsync(ct);

        return Ok(new { success = true, count = items.Count, data = items.Select(MapReminder).ToList() });
    }

    [HttpPost("reminders")]
    public async Task<IActionResult> CreateReminder([FromBody] JsonElement body, CancellationToken ct)
    {
        var entityType = GetString(body, "entityType") ?? "account";
        var entityId = GetString(body, "entityId");
        var title = GetString(body, "title");
        var remindAt = GetDateTime(body, "remindAt");

        if (string.IsNullOrWhiteSpace(entityId) || string.IsNullOrWhiteSpace(title) || !remindAt.HasValue)
            return BadRequest(new { success = false, message = "Valid entityId, title, and remindAt are required." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;
        var assignedToUserId = GetString(body, "assignedToUserId") ?? user.Id;
        var assignedToName = GetString(body, "assignedToName");
        var assignedToEmail = GetString(body, "assignedToEmail");

        if (string.IsNullOrWhiteSpace(assignedToEmail) || string.IsNullOrWhiteSpace(assignedToName))
        {
            if (string.Equals(assignedToUserId, user.Id, StringComparison.OrdinalIgnoreCase))
            {
                assignedToName ??= user.Name;
                assignedToEmail ??= user.Email;
            }
            else
            {
                var assignee = await _db.Users
                    .AsNoTracking()
                    .Where(u => u.Id == assignedToUserId)
                    .Select(u => new { u.Name, u.Email })
                    .FirstOrDefaultAsync(ct);

                assignedToName ??= assignee?.Name ?? user.Name;
                assignedToEmail ??= assignee?.Email ?? string.Empty;
            }
        }

        var entity = new PgCrmReminder
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = entityType,
            EntityId = entityId,
            Title = title.Trim(),
            Description = GetString(body, "description"),
            RemindAt = remindAt.Value,
            AssignedToUserId = assignedToUserId,
            AssignedToName = assignedToName,
            AssignedToEmail = assignedToEmail,
            Status = GetString(body, "status") ?? "Pending",
            CreatedBy = user.Id,
            CreatedByName = user.Name,
            CreatedByEmail = user.Email,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.CrmReminders.Add(entity);
        _db.CrmActivities.Add(new PgCrmActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = entityType,
            EntityId = entityId,
            Tab = "reminder",
            Title = $"Reminder: {entity.Title}",
            Notes = string.IsNullOrWhiteSpace(entity.Description)
                ? $"Assigned to {assignedToName} for {entity.RemindAt:dd MMM yyyy, hh:mm tt}"
                : $"{entity.Description} (Assigned to {assignedToName} for {entity.RemindAt:dd MMM yyyy, hh:mm tt})",
            FollowUpDate = entity.RemindAt,
            FollowUpStatus = entity.Status,
            AssignedTo = assignedToName,
            CreatedBy = user.Id,
            CreatedByName = user.Name,
            CreatedByEmail = user.Email,
            CreatedAt = now
        });

        _db.Remarks.Add(new PgRemark
        {
            Id = ObjectId.GenerateNewId().ToString(),
            AccountId = string.Equals(entityType, "account", StringComparison.OrdinalIgnoreCase) ? entityId : null,
            DealId = string.Equals(entityType, "deal", StringComparison.OrdinalIgnoreCase) ? entityId : null,
            RelatedEntityId = entityId,
            RelatedEntityType = entityType,
            Category = "reminder",
            Content = string.IsNullOrWhiteSpace(entity.Description)
                ? entity.Title
                : $"{entity.Title} — {entity.Description}",
            RemarkDate = entity.RemindAt,
            CreatedBy = user.Id,
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);
        return StatusCode(201, new { success = true, data = MapReminder(entity) });
    }

    [HttpPatch("reminders/{id}")]
    [HttpPatch("reminders/{id}/status")]
    public async Task<IActionResult> UpdateReminderStatus(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var status = GetString(body, "status");
        if (string.IsNullOrWhiteSpace(status))
            return BadRequest(new { success = false, message = "status is required." });

        var entity = await _db.CrmReminders.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Reminder not found." });

        entity.Status = status;
        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return Ok(new { success = true, data = MapReminder(entity) });
    }

    private static object MapActivity(PgCrmActivity a) => new
    {
        _id = a.Id,
        id = a.Id,
        entityType = a.EntityType,
        entityId = a.EntityId,
        tab = a.Tab,
        title = a.Title,
        notes = a.Notes,
        metadata = string.IsNullOrWhiteSpace(a.MetadataJson) ? null : JsonSerializer.Deserialize<JsonElement?>(a.MetadataJson),
        followUpDate = a.FollowUpDate,
        followUpStatus = a.FollowUpStatus,
        assignedTo = a.AssignedTo,
        createdBy = a.CreatedBy,
        createdByName = a.CreatedByName,
        createdByEmail = a.CreatedByEmail,
        createdAt = a.CreatedAt,
        updatedAt = a.UpdatedAt
    };

    private static object MapQuotation(PgCrmQuotation q) => new
    {
        _id = q.Id,
        id = q.Id,
        quotationNumber = q.QuotationNumber,
        entityType = q.EntityType,
        entityId = q.EntityId,
        customerName = q.CustomerName,
        projectName = q.ProjectName,
        items = JsonSerializer.Deserialize<List<CrmQuotationItem>>(q.ItemsJson, JsonOpts),
        subTotal = q.SubTotal,
        taxPercent = q.TaxPercent,
        taxAmount = q.TaxAmount,
        totalAmount = q.TotalAmount,
        validUntil = q.ValidUntil,
        notes = q.Notes,
        status = q.Status,
        createdBy = q.CreatedBy,
        createdByName = q.CreatedByName,
        createdByEmail = q.CreatedByEmail,
        createdAt = q.CreatedAt,
        updatedAt = q.UpdatedAt
    };

    private static object MapReminder(PgCrmReminder r) => new
    {
        _id = r.Id,
        id = r.Id,
        entityType = r.EntityType,
        entityId = r.EntityId,
        title = r.Title,
        description = r.Description,
        remindAt = r.RemindAt,
        assignedToUserId = r.AssignedToUserId,
        assignedToName = r.AssignedToName,
        status = r.Status,
        createdBy = r.CreatedBy,
        createdByName = r.CreatedByName,
        createdByEmail = r.CreatedByEmail,
        createdAt = r.CreatedAt,
        updatedAt = r.UpdatedAt
    };

    private static string? GetString(JsonElement el, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(prop, out var p) && p.ValueKind == JsonValueKind.String
            ? p.GetString() : null;

    private static double? GetDouble(JsonElement el, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(prop, out var p) && p.ValueKind == JsonValueKind.Number && p.TryGetDouble(out var d)
            ? d : null;

    private static DateTime? GetDateTime(JsonElement el, string prop)
        => DateTime.TryParse(GetString(el, prop), out var dt) ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : null;
}
