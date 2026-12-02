using System.Text.Json;
using LumosEventCRM.API.Security;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Authorize]
[Route("api/sales-crm/deals")]
public class CrmDealsController : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };
    private readonly AppDbContext _db;

    public CrmDealsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyDeals(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 50,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        return await QueryDealsAsync(search, status, ownerFilterUser: user.IsAdmin ? null : user, page, limit, ct);
    }

    [HttpGet]
    [HttpGet("search")]
    public async Task<IActionResult> SearchAllDeals(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 50,
        CancellationToken ct = default)
    {
        return await QueryDealsAsync(search, status, ownerFilterUser: null, page, limit, ct);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetDealById(string id, CancellationToken ct)
    {
        var deal = await _db.Deals.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (deal is null)
            return NotFound(new { success = false, message = "Deal not found." });

        PgLeadAccount? linkedAcc = null;
        var accIdStr = deal.AccountId ?? deal.SourceId;
        if (!string.IsNullOrWhiteSpace(accIdStr))
        {
            linkedAcc = await _db.Leads.AsNoTracking().FirstOrDefaultAsync(x => x.Id == accIdStr && !x.IsDeleted, ct);
        }

        var mapped = MapDeal(deal);
        return Ok(new
        {
            success = true,
            deal = mapped,
            linkedAccount = linkedAcc is null ? null : CrmAccountsController.MapAccount(linkedAcc),
            data = mapped
        });
    }

    [HttpPost]
    public async Task<IActionResult> CreateDeal([FromBody] JsonElement body, CancellationToken ct)
    {
        var dealName = GetString(body, "dealName");
        if (string.IsNullOrWhiteSpace(dealName)) dealName = GetString(body, "title");
        if (string.IsNullOrWhiteSpace(dealName)) dealName = GetString(body, "projectName");
        if (string.IsNullOrWhiteSpace(dealName)) dealName = GetString(body, "customerName");
        if (string.IsNullOrWhiteSpace(dealName))
            return BadRequest(new { success = false, message = "dealName is required." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;
        var nextDealSeq = await _db.Database.SqlQueryRaw<long>("SELECT nextval('seq_deals_number') AS \"Value\"").FirstAsync(ct);
        var dealNumber = GetString(body, "dealNumber") ?? $"DEAL-{nextDealSeq}";

        var rawOwner = GetString(body, "dealOwner");
        var rawOwnerEmail = GetString(body, "dealOwnerEmail");
        var rawOwnerId = GetString(body, "ownerUserId");

        var sourceType = GetString(body, "sourceType") ?? "lead";
        var sourceId = GetString(body, "sourceId");
        var accountId = GetString(body, "accountId");
        var accountNumber = GetString(body, "accountNumber");
        var linkedAccountName = GetString(body, "linkedAccountName") ?? GetString(body, "customerName");
        var linkedAccountNumber = GetString(body, "linkedAccountNumber") ?? accountNumber;
        var customerName = GetString(body, "customerName") ?? linkedAccountName;
        var customerNumber = GetString(body, "customerNumber");

        if (!string.IsNullOrWhiteSpace(sourceId))
        {
            if (string.Equals(sourceType, "deal", StringComparison.OrdinalIgnoreCase))
            {
                var srcDeal = await _db.Deals.AsNoTracking().FirstOrDefaultAsync(x => x.Id == sourceId, ct);
                if (srcDeal is not null)
                {
                    accountId ??= srcDeal.AccountId;
                    accountNumber ??= srcDeal.AccountNumber ?? srcDeal.LinkedAccountNumber;
                    linkedAccountName ??= srcDeal.LinkedAccountName ?? srcDeal.DealName ?? srcDeal.CustomerName;
                    linkedAccountNumber ??= srcDeal.LinkedAccountNumber ?? srcDeal.AccountNumber ?? srcDeal.DealNumber;
                    customerName ??= srcDeal.CustomerName ?? linkedAccountName;
                    customerNumber ??= srcDeal.CustomerNumber ?? srcDeal.DealNumber;
                }
            }
            else
            {
                var srcLead = await _db.Leads.AsNoTracking().FirstOrDefaultAsync(x => x.Id == sourceId && !x.IsDeleted, ct);
                if (srcLead is not null)
                {
                    accountId ??= srcLead.Id;
                    accountNumber ??= srcLead.AccountNumber ?? srcLead.AccountNo?.ToString();
                    linkedAccountName ??= srcLead.AccountName;
                    linkedAccountNumber ??= accountNumber;
                    customerName ??= srcLead.CustomerName ?? srcLead.AccountName;
                    customerNumber ??= accountNumber;
                }
            }
        }

        var entity = new PgDeal
        {
            Id = ObjectId.GenerateNewId().ToString(),
            DealNumber = dealNumber,
            DealName = dealName.Trim(),
            Title = GetString(body, "title") ?? dealName.Trim(),
            AccountId = accountId,
            AccountNumber = accountNumber,
            LinkedAccountName = linkedAccountName,
            LinkedAccountNumber = linkedAccountNumber,
            CustomerName = customerName,
            CustomerNumber = customerNumber,
            SourceType = sourceType,
            SourceId = sourceId,
            DealOwner = string.IsNullOrWhiteSpace(rawOwner) ? user.Name : rawOwner.Trim(),
            DealOwnerEmail = string.IsNullOrWhiteSpace(rawOwnerEmail) ? user.Email : rawOwnerEmail.Trim(),
            OwnerUserId = string.IsNullOrWhiteSpace(rawOwnerId) ? user.Id : rawOwnerId.Trim(),
            DealDate = GetDateTime(body, "dealDate") ?? now,
            ProjectName = GetString(body, "projectName"),
            DealType = GetString(body, "dealType"),
            Description = GetString(body, "description"),
            DealValue = GetDouble(body, "dealValue") ?? 0,
            PoValue = GetDouble(body, "poValue") ?? 0,
            Currency = GetString(body, "currency") ?? "INR",
            Status = NormalizeStatus(GetString(body, "status")),
            Probability = GetDouble(body, "probability") ?? 10,
            ExpectedClosureDate = GetDateTime(body, "expectedClosureDate"),
            ProductCategory = GetString(body, "productCategory"),
            ConsultantName = GetString(body, "consultantName"),
            PmcName = GetString(body, "pmcName"),
            Address = GetString(body, "address"),
            City = GetString(body, "city"),
            State = GetString(body, "state"),
            CustomerRefNo = GetString(body, "customerRefNo"),
            CustomerRefDate = GetDateTime(body, "customerRefDate"),
            Gstin = GetString(body, "gstin"),
            JobNo = GetString(body, "jobNo"),
            QuotationStatus = GetString(body, "quotationStatus"),
            OrderStatus = GetString(body, "orderStatus"),
            ContactPerson = GetString(body, "contactPerson"),
            Designation = GetString(body, "designation"),
            ContactEmail = GetString(body, "contactEmail"),
            ContactMobile = GetString(body, "contactMobile"),
            SecondaryPhone = GetString(body, "secondaryPhone"),
            ContactsJson = JsonSerializer.Serialize(ParseContacts(body)),
            CreatedBy = user.Id,
            CreatedByName = user.Name,
            CreatedByEmail = user.Email,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Deals.Add(entity);
        await _db.SaveChangesAsync(ct);

        var mapped = MapDeal(entity);
        return StatusCode(201, new { success = true, message = "Deal created successfully.", deal = mapped, data = mapped });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateDeal(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Deal not found." });

        void SetIfPresent(string key, Action<string> setter)
        {
            var v = GetString(body, key);
            if (v is not null) setter(v);
        }

        SetIfPresent("dealName", v => entity.DealName = v.Trim());
        SetIfPresent("title", v => entity.Title = v.Trim());
        SetIfPresent("linkedAccountName", v => entity.LinkedAccountName = v);
        SetIfPresent("customerName", v => entity.CustomerName = v);
        SetIfPresent("dealOwner", v => entity.DealOwner = v);
        SetIfPresent("dealOwnerEmail", v => entity.DealOwnerEmail = v);
        SetIfPresent("projectName", v => entity.ProjectName = v);
        SetIfPresent("dealType", v => entity.DealType = v);
        SetIfPresent("description", v => entity.Description = v);
        SetIfPresent("productCategory", v => entity.ProductCategory = v);
        SetIfPresent("consultantName", v => entity.ConsultantName = v);
        SetIfPresent("pmcName", v => entity.PmcName = v);
        SetIfPresent("address", v => entity.Address = v);
        SetIfPresent("city", v => entity.City = v);
        SetIfPresent("state", v => entity.State = v);
        SetIfPresent("gstin", v => entity.Gstin = v);
        SetIfPresent("jobNo", v => entity.JobNo = v);
        SetIfPresent("quotationStatus", v => entity.QuotationStatus = v);
        SetIfPresent("orderStatus", v => entity.OrderStatus = v);
        SetIfPresent("contactPerson", v => entity.ContactPerson = v);
        SetIfPresent("designation", v => entity.Designation = v);
        SetIfPresent("contactEmail", v => entity.ContactEmail = v);
        SetIfPresent("contactMobile", v => entity.ContactMobile = v);
        SetIfPresent("secondaryPhone", v => entity.SecondaryPhone = v);

        var status = GetString(body, "status");
        if (status is not null) entity.Status = NormalizeStatus(status);

        var dv = GetDouble(body, "dealValue");
        if (dv.HasValue) entity.DealValue = dv.Value;
        var pv = GetDouble(body, "poValue");
        if (pv.HasValue) entity.PoValue = pv.Value;
        var prob = GetDouble(body, "probability");
        if (prob.HasValue) entity.Probability = prob.Value;

        if (body.ValueKind == JsonValueKind.Object && body.TryGetProperty("contacts", out var contactsProp) && contactsProp.ValueKind == JsonValueKind.Array)
            entity.ContactsJson = JsonSerializer.Serialize(ParseContacts(body));

        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var mapped = MapDeal(entity);
        return Ok(new { success = true, message = "Deal updated successfully.", deal = mapped, data = mapped });
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateDealStatus(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var status = GetString(body, "status");
        if (string.IsNullOrWhiteSpace(status))
            return BadRequest(new { success = false, message = "status is required." });

        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Deal not found." });

        entity.Status = NormalizeStatus(status);
        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return Ok(new { success = true, message = "Deal status updated.", data = MapDeal(entity) });
    }

    [HttpPatch("{id}/reassign")]
    public async Task<IActionResult> ReassignDeal(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Deal not found." });

        var newOwner = GetString(body, "dealOwner") ?? GetString(body, "ownerName");
        var newOwnerEmail = GetString(body, "dealOwnerEmail") ?? GetString(body, "ownerEmail");
        var newOwnerId = GetString(body, "ownerUserId");

        if (newOwner is not null) entity.DealOwner = newOwner;
        if (newOwnerEmail is not null) entity.DealOwnerEmail = newOwnerEmail;
        if (!string.IsNullOrWhiteSpace(newOwnerId)) entity.OwnerUserId = newOwnerId.Trim();
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Deal reassigned.", data = MapDeal(entity) });
    }

    [HttpPatch("{id}/convert-to-po")]
    [HttpPost("{id}/convert-to-po")]
    public async Task<IActionResult> ConvertToPo(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var poNumber = GetString(body, "poNumber");
        if (string.IsNullOrWhiteSpace(poNumber))
            return BadRequest(new { success = false, message = "poNumber is required." });

        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Deal not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        entity.PoConverted = true;
        entity.PoNumber = poNumber.Trim();
        entity.PoDate = GetDateTime(body, "poDate") ?? now;
        entity.PoConvertedAt = now;
        entity.PoConvertedBy = user.Name;
        entity.Status = "won";
        entity.OrderStatus = "PO Received";
        entity.UpdatedAt = now;

        var poVal = GetDouble(body, "poValue");
        if (poVal.HasValue) entity.PoValue = poVal.Value;

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Deal converted to PO successfully.", data = MapDeal(entity) });
    }

    private async Task<IActionResult> QueryDealsAsync(
        string? search, string? status, CurrentUserContext? ownerFilterUser, int page, int limit, CancellationToken ct)
    {
        page = Math.Max(1, page);
        limit = Math.Clamp(limit, 1, 500);

        IQueryable<PgDeal> q = _db.Deals.AsNoTracking();

        if (ownerFilterUser is not null)
        {
            q = q.Where(x =>
                x.DealOwnerEmail == ownerFilterUser.Email ||
                x.CreatedByEmail == ownerFilterUser.Email ||
                x.DealOwner == ownerFilterUser.Name ||
                x.OwnerUserId == ownerFilterUser.Id ||
                x.CreatedBy == ownerFilterUser.Id);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            q = q.Where(x =>
                x.DealName.ToLower().Contains(s) ||
                (x.DealNumber != null && x.DealNumber.ToLower().Contains(s)) ||
                (x.LinkedAccountName != null && x.LinkedAccountName.ToLower().Contains(s)) ||
                (x.CustomerName != null && x.CustomerName.ToLower().Contains(s)) ||
                (x.ContactPerson != null && x.ContactPerson.ToLower().Contains(s)) ||
                (x.ContactMobile != null && x.ContactMobile.ToLower().Contains(s)));
        }

        if (!string.IsNullOrWhiteSpace(status) && status != "all")
        {
            var norm = NormalizeStatus(status);
            q = q.Where(x => x.Status == norm);
        }

        var total = await q.LongCountAsync(ct);
        var items = await q
            .OrderByDescending(x => x.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync(ct);

        var totalPages = (int)Math.Ceiling(total / (double)limit);
        var mapped = items.Select(MapDeal).ToList();

        return Ok(new
        {
            success = true,
            count = mapped.Count,
            total,
            page,
            totalPages,
            items = mapped,
            pagination = new { page, limit, total, totalPages },
            data = mapped
        });
    }

    public static object MapDeal(PgDeal d) => new
    {
        _id = d.Id,
        id = d.Id,
        dealNumber = d.DealNumber,
        dealName = d.DealName,
        title = d.Title,
        accountId = d.AccountId,
        accountNumber = d.AccountNumber,
        linkedAccountName = d.LinkedAccountName,
        linkedAccountNumber = d.LinkedAccountNumber,
        customerName = d.CustomerName,
        customerNumber = d.CustomerNumber,
        sourceType = d.SourceType,
        sourceId = d.SourceId,
        dealOwner = d.DealOwner,
        dealOwnerEmail = d.DealOwnerEmail,
        ownerUserId = d.OwnerUserId,
        dealDate = d.DealDate,
        projectName = d.ProjectName,
        dealType = d.DealType,
        description = d.Description,
        dealValue = d.DealValue,
        poValue = d.PoValue,
        currency = d.Currency,
        status = d.Status,
        stage = d.Status,
        probability = d.Probability,
        expectedClosureDate = d.ExpectedClosureDate,
        productCategory = d.ProductCategory,
        consultantName = d.ConsultantName,
        pmcName = d.PmcName,
        address = d.Address,
        city = d.City,
        state = d.State,
        customerRefNo = d.CustomerRefNo,
        customerRefDate = d.CustomerRefDate,
        gstin = d.Gstin,
        jobNo = d.JobNo,
        quotationStatus = d.QuotationStatus,
        orderStatus = d.OrderStatus,
        poConverted = d.PoConverted,
        poNumber = d.PoNumber,
        poDate = d.PoDate,
        poConvertedAt = d.PoConvertedAt,
        poConvertedBy = d.PoConvertedBy,
        contactPerson = d.ContactPerson,
        designation = d.Designation,
        contactEmail = d.ContactEmail,
        contactMobile = d.ContactMobile,
        secondaryPhone = d.SecondaryPhone,
        contacts = DeserializeContacts(d.ContactsJson),
        createdByName = d.CreatedByName,
        createdByEmail = d.CreatedByEmail,
        createdAt = d.CreatedAt,
        updatedAt = d.UpdatedAt
    };

    private static List<CrmContactItem> DeserializeContacts(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new();
        try { return JsonSerializer.Deserialize<List<CrmContactItem>>(json, JsonOpts) ?? new(); }
        catch { return new(); }
    }

    private static string NormalizeStatus(string? s)
        => string.IsNullOrWhiteSpace(s) ? "new" : s.Trim().ToLowerInvariant();

    private static List<CrmContactItem> ParseContacts(JsonElement body)
    {
        if (body.ValueKind != JsonValueKind.Object || !body.TryGetProperty("contacts", out var p) || p.ValueKind != JsonValueKind.Array)
            return new List<CrmContactItem>();

        return p.EnumerateArray()
            .Where(x => x.ValueKind == JsonValueKind.Object)
            .Select(x => new CrmContactItem
            {
                Name = GetString(x, "name"),
                Designation = GetString(x, "designation"),
                Email = GetString(x, "email"),
                Mobile = GetString(x, "mobile"),
                SecondaryPhone = GetString(x, "secondaryPhone")
            }).ToList();
    }

    private static string? GetString(JsonElement el, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(prop, out var p) && p.ValueKind == JsonValueKind.String
            ? p.GetString() : null;

    private static double? GetDouble(JsonElement el, string prop)
    {
        if (el.ValueKind != JsonValueKind.Object || !el.TryGetProperty(prop, out var p)) return null;
        if (p.ValueKind == JsonValueKind.Number && p.TryGetDouble(out var d)) return d;
        if (p.ValueKind == JsonValueKind.String && double.TryParse(p.GetString(), out var ds)) return ds;
        return null;
    }

    private static DateTime? GetDateTime(JsonElement el, string prop)
        => DateTime.TryParse(GetString(el, prop), out var dt) ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : null;
}
