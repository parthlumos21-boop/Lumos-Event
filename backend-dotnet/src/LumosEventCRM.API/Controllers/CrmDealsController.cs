using System.Text.Json;
using LumosEventCRM.API.Security;
using LumosEventCRM.Application.DTOs.Crm;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using LumosEventCRM.Infrastructure.Services.Crm;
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
    private readonly IDealReassignmentService _reassignmentService;
    private readonly IDealStatusService _statusService;

    public CrmDealsController(
        AppDbContext db,
        IDealReassignmentService reassignmentService,
        IDealStatusService statusService)
    {
        _db = db;
        _reassignmentService = reassignmentService;
        _statusService = statusService;
    }

    public sealed class DealFilterQuery
    {
        public string? Search { get; set; }
        public string? Status { get; set; }
        public string? Stages { get; set; }
        public string? DealNumber { get; set; }
        public string? DealName { get; set; }
        public string? DealTypes { get; set; }
        public DateTime? DealDateFrom { get; set; }
        public DateTime? DealDateTo { get; set; }
        public string? ProjectName { get; set; }
        public string? ProductCategories { get; set; }
        public string? JobNo { get; set; }
        public string? Description { get; set; }
        public string? AccountNames { get; set; }
        public string? AccountNumber { get; set; }
        public string? CustomerName { get; set; }
        public string? ContactPerson { get; set; }
        public string? ContactMobile { get; set; }
        public string? ContactEmail { get; set; }
        public string? SecondaryPhone { get; set; }
        public string? Consultants { get; set; }
        public string? DealOwners { get; set; }
        public string? AddedBy { get; set; }
        public string? QuotationStatuses { get; set; }
        public string? OrderStatuses { get; set; }
        public string? LostReasons { get; set; }
        public double? DealValueMin { get; set; }
        public double? DealValueMax { get; set; }
        public double? ProbabilityMin { get; set; }
        public double? ProbabilityMax { get; set; }
        public double? PoValueMin { get; set; }
        public double? PoValueMax { get; set; }
        public string? GstinAvailability { get; set; }
        public string? CustomerRefNo { get; set; }
        public string? QuotationNumber { get; set; }
        public string? QuotationOwnerName { get; set; }
        public DateTime? CustomerRefDateFrom { get; set; }
        public DateTime? CustomerRefDateTo { get; set; }
        public DateTime? ExpectedClosureFrom { get; set; }
        public DateTime? ExpectedClosureTo { get; set; }
        public DateTime? CreatedDateFrom { get; set; }
        public DateTime? CreatedDateTo { get; set; }
        public DateTime? UpdatedDateFrom { get; set; }
        public DateTime? UpdatedDateTo { get; set; }
        public int? AgeingMin { get; set; }
        public int? AgeingMax { get; set; }
        public string? SortBy { get; set; }
        public string? SortDir { get; set; }
        public bool OnlyMine { get; set; }
        public int Page { get; set; } = 1;
        public int Limit { get; set; } = 25;
    }

    [HttpGet("facets")]
    [HttpGet("filter-options")]
    public async Task<IActionResult> GetFilterOptions([FromQuery] DealFilterQuery filter, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var ownerFilterUser = filter.OnlyMine ? user : null;
        var baseQuery = BuildFilteredDealsQuery(filter, ownerFilterUser);

        static async Task<List<object>> GroupFacetAsync(IQueryable<string?> source, CancellationToken token)
        {
            var rows = await source
                .Where(v => v != null && v != "")
                .GroupBy(v => v!)
                .Select(g => new { value = g.Key, label = g.Key, count = g.Count() })
                .OrderByDescending(x => x.count)
                .ThenBy(x => x.label)
                .Take(100)
                .ToListAsync(token);
            return rows.Cast<object>().ToList();
        }

        var dealTypes = await GroupFacetAsync(baseQuery.Select(x => x.DealType), ct);
        var productCategories = await GroupFacetAsync(baseQuery.Select(x => x.ProductCategory), ct);
        var accountNames = await GroupFacetAsync(baseQuery.Select(x => x.LinkedAccountName ?? x.CustomerName), ct);
        var consultants = await GroupFacetAsync(baseQuery.Select(x => x.ConsultantName), ct);
        var dealOwners = await GroupFacetAsync(baseQuery.Select(x => x.DealOwner), ct);
        var addedBy = await GroupFacetAsync(baseQuery.Select(x => x.CreatedByName), ct);
        var stages = await GroupFacetAsync(baseQuery.Select(x => x.Status), ct);
        var quotationStatuses = await GroupFacetAsync(baseQuery.Select(x => x.QuotationStatus), ct);
        var orderStatuses = await GroupFacetAsync(baseQuery.Select(x => x.OrderStatus), ct);
        var lostReasons = await GroupFacetAsync(baseQuery.Select(x => x.ReasonForLost), ct);

        var availability = new
        {
            gstin = new
            {
                available = await baseQuery.CountAsync(x => x.Gstin != null && x.Gstin != "", ct),
                notAvailable = await baseQuery.CountAsync(x => x.Gstin == null || x.Gstin == "", ct)
            }
        };

        return Ok(new
        {
            success = true,
            data = new
            {
                dealTypes,
                productCategories,
                accountNames,
                consultants,
                dealOwners,
                addedBy,
                stages,
                quotationStatuses,
                orderStatuses,
                lostReasons,
                availability
            }
        });
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyDeals([FromQuery] DealFilterQuery filter, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        return await QueryDealsAsync(filter, ownerFilterUser: user, isSearchNonAdmin: false, ct);
    }

    [HttpGet]
    [HttpGet("search")]
    public async Task<IActionResult> SearchAllDeals([FromQuery] DealFilterQuery filter, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var isSearchNonAdmin = user is not null && !user.IsAdmin;
        return await QueryDealsAsync(filter, ownerFilterUser: null, isSearchNonAdmin: isSearchNonAdmin, ct);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetDealById(string id, CancellationToken ct)
    {
        var deal = await _db.Deals.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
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
        SetIfPresent("customerRefNo", v => entity.CustomerRefNo = v);
        SetIfPresent("quotationStatus", v => entity.QuotationStatus = v);
        SetIfPresent("orderStatus", v => entity.OrderStatus = v);
        SetIfPresent("contactPerson", v => entity.ContactPerson = v);
        SetIfPresent("designation", v => entity.Designation = v);
        SetIfPresent("contactEmail", v => entity.ContactEmail = v);
        SetIfPresent("contactMobile", v => entity.ContactMobile = v);
        SetIfPresent("secondaryPhone", v => entity.SecondaryPhone = v);

        var custRefDate = GetDateTime(body, "customerRefDate");
        if (custRefDate.HasValue) entity.CustomerRefDate = custRefDate;
        var dealDate = GetDateTime(body, "dealDate");
        if (dealDate.HasValue) entity.DealDate = dealDate;
        var expClosure = GetDateTime(body, "expectedClosureDate");
        if (expClosure.HasValue) entity.ExpectedClosureDate = expClosure;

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
    public async Task<IActionResult> UpdateDealStatus(string id, [FromBody] InlineDealStatusRequest req, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var actor = new ReassignmentActorContext(current.Id, current.Name, current.Email, current.Role, current.OwnerCode, false);
        try
        {
            var updated = await _statusService.UpdateInlineStatusAsync(id, req, actor, ct);
            return Ok(new { success = true, message = "Deal status updated.", data = MapDeal(updated) });
        }
        catch (ReassignmentForbiddenException) { return Forbid(); }
        catch (ReassignmentNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
        catch (ReassignmentValidationException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpPatch("{id}/change-status")]
    public async Task<IActionResult> ChangeDealStatus(string id, [FromBody] ChangeDealStatusRequest req, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var actor = new ReassignmentActorContext(current.Id, current.Name, current.Email, current.Role, current.OwnerCode, false);
        try
        {
            var updated = await _statusService.ChangeStatusAsync(id, req, actor, ct);
            return Ok(new { success = true, message = "Deal status changed.", data = MapDeal(updated) });
        }
        catch (ReassignmentForbiddenException) { return Forbid(); }
        catch (ReassignmentNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
        catch (ReassignmentValidationException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpPatch("{id}/po-value")]
    public async Task<IActionResult> UpdateDealPoValue(string id, [FromBody] UpdateDealPoValueRequest req, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var actor = new ReassignmentActorContext(current.Id, current.Name, current.Email, current.Role, current.OwnerCode, false);
        try
        {
            var updated = await _statusService.UpdatePoValueAsync(id, req, actor, ct);
            return Ok(new { success = true, message = "PO Value saved.", data = MapDeal(updated) });
        }
        catch (ReassignmentForbiddenException) { return Forbid(); }
        catch (ReassignmentNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
        catch (ReassignmentValidationException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpPatch("{id}/reassign")]
    public async Task<IActionResult> ReassignDeal(string id, [FromBody] ReassignDealRequest req, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var hasPerm = User.Claims.Any(c => c.Type == "permission" && c.Value == "deals.reassign");
        var actor = new ReassignmentActorContext(current.Id, current.Name, current.Email, current.Role, current.OwnerCode, hasPerm);

        try
        {
            var updated = await _reassignmentService.ReassignAsync(id, req, actor, ct);
            return Ok(new { success = true, message = "Deal reassigned.", data = MapDeal(updated) });
        }
        catch (ReassignmentForbiddenException)
        {
            return Forbid();
        }
        catch (ReassignmentNotFoundException ex)
        {
            return NotFound(new { success = false, message = ex.Message });
        }
        catch (ReassignmentValidationException ex)
        {
            return BadRequest(new { success = false, message = ex.Message });
        }
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> DeleteDeal(string id, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Deal not found." });

        var now = DateTime.UtcNow;
        entity.IsDeleted = true;
        entity.DeletedAt = now;
        entity.DeletedBy = current?.Id;
        entity.UpdatedAt = now;

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Deal deleted successfully." });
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

    private static List<string> SplitCsv(string? raw) =>
        string.IsNullOrWhiteSpace(raw)
            ? new List<string>()
            : raw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                 .Where(v => !string.IsNullOrWhiteSpace(v) && !string.Equals(v, "all", StringComparison.OrdinalIgnoreCase))
                 .Distinct(StringComparer.OrdinalIgnoreCase)
                 .ToList();

    private IQueryable<PgDeal> BuildFilteredDealsQuery(DealFilterQuery filter, CurrentUserContext? ownerFilterUser)
    {
        IQueryable<PgDeal> q = _db.Deals.AsNoTracking().Where(x => !x.IsDeleted);

        if (ownerFilterUser is not null)
        {
            q = q.Where(x =>
                x.CreatedBy == ownerFilterUser.Id ||
                (string.IsNullOrEmpty(x.CreatedBy) && x.CreatedByEmail == ownerFilterUser.Email));
        }

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var s = filter.Search.Trim().ToLower();
            q = q.Where(x =>
                x.DealName.ToLower().Contains(s) ||
                (x.DealNumber != null && x.DealNumber.ToLower().Contains(s)) ||
                (x.ProjectName != null && x.ProjectName.ToLower().Contains(s)) ||
                (x.LinkedAccountName != null && x.LinkedAccountName.ToLower().Contains(s)) ||
                (x.CustomerName != null && x.CustomerName.ToLower().Contains(s)) ||
                (x.ContactPerson != null && x.ContactPerson.ToLower().Contains(s)) ||
                (x.ContactMobile != null && x.ContactMobile.ToLower().Contains(s)));
        }

        var stages = SplitCsv(filter.Stages ?? filter.Status).Select(NormalizeStatus).ToList();
        if (stages.Count > 0)
        {
            var expandedStages = stages
                .SelectMany(s => new[] { s, s.Replace('_', ' ') })
                .Distinct()
                .ToList();
            q = q.Where(x => expandedStages.Contains(x.Status.ToLower()));
        }

        if (!string.IsNullOrWhiteSpace(filter.DealNumber))
        {
            var dn = filter.DealNumber.Trim().ToLower();
            q = q.Where(x => x.DealNumber != null && x.DealNumber.ToLower().Contains(dn));
        }
        if (!string.IsNullOrWhiteSpace(filter.DealName))
        {
            var nm = filter.DealName.Trim().ToLower();
            q = q.Where(x => x.DealName.ToLower().Contains(nm));
        }

        var dealTypes = SplitCsv(filter.DealTypes);
        if (dealTypes.Count > 0) q = q.Where(x => x.DealType != null && dealTypes.Contains(x.DealType));

        if (filter.DealDateFrom.HasValue)
        {
            var from = DateTime.SpecifyKind(filter.DealDateFrom.Value.Date, DateTimeKind.Utc);
            q = q.Where(x => (x.DealDate ?? x.CreatedAt) >= from);
        }
        if (filter.DealDateTo.HasValue)
        {
            var to = DateTime.SpecifyKind(filter.DealDateTo.Value.Date.AddDays(1), DateTimeKind.Utc);
            q = q.Where(x => (x.DealDate ?? x.CreatedAt) < to);
        }

        if (!string.IsNullOrWhiteSpace(filter.ProjectName))
        {
            var pn = filter.ProjectName.Trim().ToLower();
            q = q.Where(x => (x.ProjectName != null && x.ProjectName.ToLower().Contains(pn)) || x.DealName.ToLower().Contains(pn));
        }

        var prodCats = SplitCsv(filter.ProductCategories);
        if (prodCats.Count > 0) q = q.Where(x => x.ProductCategory != null && prodCats.Contains(x.ProductCategory));

        if (!string.IsNullOrWhiteSpace(filter.JobNo))
        {
            var jn = filter.JobNo.Trim().ToLower();
            q = q.Where(x => x.JobNo != null && x.JobNo.ToLower().Contains(jn));
        }
        if (!string.IsNullOrWhiteSpace(filter.Description))
        {
            var desc = filter.Description.Trim().ToLower();
            q = q.Where(x => x.Description != null && x.Description.ToLower().Contains(desc));
        }

        var accNames = SplitCsv(filter.AccountNames);
        if (accNames.Count > 0)
            q = q.Where(x => (x.LinkedAccountName != null && accNames.Contains(x.LinkedAccountName)) || (x.CustomerName != null && accNames.Contains(x.CustomerName)));

        if (!string.IsNullOrWhiteSpace(filter.AccountNumber))
        {
            var an = filter.AccountNumber.Trim().ToLower();
            q = q.Where(x => (x.AccountNumber != null && x.AccountNumber.ToLower().Contains(an)) || (x.LinkedAccountNumber != null && x.LinkedAccountNumber.ToLower().Contains(an)));
        }
        if (!string.IsNullOrWhiteSpace(filter.CustomerName))
        {
            var cn = filter.CustomerName.Trim().ToLower();
            q = q.Where(x => x.CustomerName != null && x.CustomerName.ToLower().Contains(cn));
        }
        if (!string.IsNullOrWhiteSpace(filter.ContactPerson))
        {
            var cp = filter.ContactPerson.Trim().ToLower();
            q = q.Where(x => x.ContactPerson != null && x.ContactPerson.ToLower().Contains(cp));
        }
        if (!string.IsNullOrWhiteSpace(filter.ContactMobile))
        {
            var cm = filter.ContactMobile.Trim().ToLower();
            q = q.Where(x => x.ContactMobile != null && x.ContactMobile.ToLower().Contains(cm));
        }
        if (!string.IsNullOrWhiteSpace(filter.ContactEmail))
        {
            var ce = filter.ContactEmail.Trim().ToLower();
            q = q.Where(x => x.ContactEmail != null && x.ContactEmail.ToLower().Contains(ce));
        }
        if (!string.IsNullOrWhiteSpace(filter.SecondaryPhone))
        {
            var sp = filter.SecondaryPhone.Trim().ToLower();
            q = q.Where(x => x.SecondaryPhone != null && x.SecondaryPhone.ToLower().Contains(sp));
        }

        var consultants = SplitCsv(filter.Consultants);
        if (consultants.Count > 0) q = q.Where(x => x.ConsultantName != null && consultants.Contains(x.ConsultantName));

        var owners = SplitCsv(filter.DealOwners);
        if (owners.Count > 0) q = q.Where(x => x.DealOwner != null && owners.Contains(x.DealOwner));

        var addedBy = SplitCsv(filter.AddedBy);
        if (addedBy.Count > 0) q = q.Where(x => x.CreatedByName != null && addedBy.Contains(x.CreatedByName));

        var qStatuses = SplitCsv(filter.QuotationStatuses);
        if (qStatuses.Count > 0) q = q.Where(x => x.QuotationStatus != null && qStatuses.Contains(x.QuotationStatus));

        var oStatuses = SplitCsv(filter.OrderStatuses);
        if (oStatuses.Count > 0) q = q.Where(x => x.OrderStatus != null && oStatuses.Contains(x.OrderStatus));

        var lostReasons = SplitCsv(filter.LostReasons);
        if (lostReasons.Count > 0) q = q.Where(x => x.ReasonForLost != null && lostReasons.Contains(x.ReasonForLost));

        if (filter.DealValueMin.HasValue) q = q.Where(x => x.DealValue >= filter.DealValueMin.Value);
        if (filter.DealValueMax.HasValue) q = q.Where(x => x.DealValue <= filter.DealValueMax.Value);
        if (filter.ProbabilityMin.HasValue) q = q.Where(x => x.Probability >= filter.ProbabilityMin.Value);
        if (filter.ProbabilityMax.HasValue) q = q.Where(x => x.Probability <= filter.ProbabilityMax.Value);
        if (filter.PoValueMin.HasValue) q = q.Where(x => x.PoValue >= filter.PoValueMin.Value);
        if (filter.PoValueMax.HasValue) q = q.Where(x => x.PoValue <= filter.PoValueMax.Value);

        if (string.Equals(filter.GstinAvailability, "available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.Gstin != null && x.Gstin != "");
        else if (string.Equals(filter.GstinAvailability, "not_available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.Gstin == null || x.Gstin == "");

        if (!string.IsNullOrWhiteSpace(filter.CustomerRefNo))
        {
            var cr = filter.CustomerRefNo.Trim().ToLower();
            q = q.Where(x => x.CustomerRefNo != null && x.CustomerRefNo.ToLower().Contains(cr));
        }

        if (filter.CustomerRefDateFrom.HasValue)
        {
            var from = DateTime.SpecifyKind(filter.CustomerRefDateFrom.Value.Date, DateTimeKind.Utc);
            q = q.Where(x => x.CustomerRefDate >= from);
        }
        if (filter.CustomerRefDateTo.HasValue)
        {
            var to = DateTime.SpecifyKind(filter.CustomerRefDateTo.Value.Date.AddDays(1), DateTimeKind.Utc);
            q = q.Where(x => x.CustomerRefDate < to);
        }

        if (filter.ExpectedClosureFrom.HasValue)
        {
            var from = DateTime.SpecifyKind(filter.ExpectedClosureFrom.Value.Date, DateTimeKind.Utc);
            q = q.Where(x => x.ExpectedClosureDate >= from);
        }
        if (filter.ExpectedClosureTo.HasValue)
        {
            var to = DateTime.SpecifyKind(filter.ExpectedClosureTo.Value.Date.AddDays(1), DateTimeKind.Utc);
            q = q.Where(x => x.ExpectedClosureDate < to);
        }

        if (filter.CreatedDateFrom.HasValue)
        {
            var from = DateTime.SpecifyKind(filter.CreatedDateFrom.Value.Date, DateTimeKind.Utc);
            q = q.Where(x => x.CreatedAt >= from);
        }
        if (filter.CreatedDateTo.HasValue)
        {
            var to = DateTime.SpecifyKind(filter.CreatedDateTo.Value.Date.AddDays(1), DateTimeKind.Utc);
            q = q.Where(x => x.CreatedAt < to);
        }

        if (filter.UpdatedDateFrom.HasValue)
        {
            var from = DateTime.SpecifyKind(filter.UpdatedDateFrom.Value.Date, DateTimeKind.Utc);
            q = q.Where(x => x.UpdatedAt >= from);
        }
        if (filter.UpdatedDateTo.HasValue)
        {
            var to = DateTime.SpecifyKind(filter.UpdatedDateTo.Value.Date.AddDays(1), DateTimeKind.Utc);
            q = q.Where(x => x.UpdatedAt < to);
        }

        var nowUtc = DateTime.UtcNow;
        if (filter.AgeingMin.HasValue)
        {
            var maxCreated = nowUtc.AddDays(-filter.AgeingMin.Value);
            q = q.Where(x => x.CreatedAt <= maxCreated);
        }
        if (filter.AgeingMax.HasValue)
        {
            var minCreated = nowUtc.AddDays(-filter.AgeingMax.Value);
            q = q.Where(x => x.CreatedAt >= minCreated);
        }

        if (!string.IsNullOrWhiteSpace(filter.QuotationNumber))
        {
            var qn = filter.QuotationNumber.Trim().ToLower();
            var matchingDealIds = _db.CrmQuotations.AsNoTracking()
                .Where(qt => qt.EntityType == "deal" && qt.QuotationNumber.ToLower().Contains(qn))
                .Select(qt => qt.DealId ?? qt.EntityId);
            q = q.Where(x => matchingDealIds.Contains(x.Id));
        }

        if (!string.IsNullOrWhiteSpace(filter.QuotationOwnerName))
        {
            var qo = filter.QuotationOwnerName.Trim().ToLower();
            var matchingDealIds = _db.CrmQuotations.AsNoTracking()
                .Where(qt => qt.EntityType == "deal" && ((qt.AccountOwner != null && qt.AccountOwner.ToLower().Contains(qo)) || (qt.CreatedByName != null && qt.CreatedByName.ToLower().Contains(qo))))
                .Select(qt => qt.DealId ?? qt.EntityId);
            q = q.Where(x => matchingDealIds.Contains(x.Id));
        }

        return q;
    }

    private async Task<IActionResult> QueryDealsAsync(
        DealFilterQuery filter, CurrentUserContext? ownerFilterUser, bool isSearchNonAdmin, CancellationToken ct)
    {
        var page = Math.Max(1, filter.Page);
        var limit = Math.Clamp(filter.Limit <= 0 ? 25 : filter.Limit, 1, 200);

        var q = BuildFilteredDealsQuery(filter, ownerFilterUser);

        var total = await q.LongCountAsync(ct);

        var asc = string.Equals(filter.SortDir, "asc", StringComparison.OrdinalIgnoreCase);
        q = (filter.SortBy ?? "createdAt").ToLowerInvariant() switch
        {
            "dealnumber" => asc ? q.OrderBy(x => x.DealNumber) : q.OrderByDescending(x => x.DealNumber),
            "dealname" => asc ? q.OrderBy(x => x.DealName) : q.OrderByDescending(x => x.DealName),
            "dealdate" => asc ? q.OrderBy(x => x.DealDate ?? x.CreatedAt) : q.OrderByDescending(x => x.DealDate ?? x.CreatedAt),
            "dealowner" => asc ? q.OrderBy(x => x.DealOwner) : q.OrderByDescending(x => x.DealOwner),
            "dealvalue" => asc ? q.OrderBy(x => x.DealValue) : q.OrderByDescending(x => x.DealValue),
            "povalue" => asc ? q.OrderBy(x => x.PoValue) : q.OrderByDescending(x => x.PoValue),
            "status" => asc ? q.OrderBy(x => x.Status) : q.OrderByDescending(x => x.Status),
            _ => asc ? q.OrderBy(x => x.CreatedAt) : q.OrderByDescending(x => x.CreatedAt)
        };

        var items = await q
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync(ct);

        var dealIds = items.Select(x => x.Id).ToList();
        var accountIds = items
            .Select(x => x.AccountId ?? x.SourceId)
            .Where(aid => !string.IsNullOrWhiteSpace(aid))
            .Distinct()
            .ToList();

        var accountNames = accountIds.Count == 0
            ? new Dictionary<string, string>()
            : await _db.Leads.AsNoTracking()
                .Where(l => accountIds.Contains(l.Id))
                .Select(l => new { l.Id, l.AccountName })
                .ToDictionaryAsync(l => l.Id, l => l.AccountName, ct);

        var latestQuotes = dealIds.Count == 0
            ? new Dictionary<string, (string? QuotationNumber, string? QuotationOwnerName)>()
            : (await _db.CrmQuotations.AsNoTracking()
                .Where(qt => qt.EntityType == "deal" && (dealIds.Contains(qt.EntityId) || (qt.DealId != null && dealIds.Contains(qt.DealId))))
                .OrderByDescending(qt => qt.Status == "Approved" || qt.QuotationStatus == "Approved")
                .ThenByDescending(qt => qt.RevisionNo)
                .ThenByDescending(qt => qt.CreatedAt)
                .Select(qt => new { KeyId = qt.DealId ?? qt.EntityId, qt.QuotationNumber, qt.AccountOwner, qt.CreatedByName })
                .ToListAsync(ct))
                .GroupBy(qt => qt.KeyId)
                .ToDictionary(g => g.Key, g => (QuotationNumber: (string?)g.First().QuotationNumber, QuotationOwnerName: (string?)(g.First().AccountOwner ?? g.First().CreatedByName)));

        var totalPages = (int)Math.Ceiling(total / (double)limit);
        var mapped = isSearchNonAdmin
            ? items.Select(d =>
            {
                latestQuotes.TryGetValue(d.Id, out var qInfo);
                var accKey = d.AccountId ?? d.SourceId;
                var accName = (!string.IsNullOrWhiteSpace(accKey) && accountNames.TryGetValue(accKey, out var ln))
                    ? ln
                    : (d.LinkedAccountName ?? d.CustomerName);
                return (object)new
                {
                    id = d.Id,
                    _id = d.Id,
                    dealNumber = d.DealNumber,
                    accountName = accName,
                    accountNumber = d.AccountNumber ?? d.LinkedAccountNumber,
                    companyCustomerName = d.CustomerName ?? accName ?? d.DealName,
                    projectName = d.ProjectName ?? d.DealName,
                    dealDate = d.DealDate ?? d.CreatedAt,
                    dealOwner = d.DealOwner,
                    ownerCode = d.OwnerCode,
                    dealType = d.DealType,
                    status = d.Status,
                    dealName = d.DealName,
                    dealValue = d.DealValue,
                    poValue = d.PoValue,
                    probability = d.Probability,
                    expectedClosureDate = d.ExpectedClosureDate,
                    description = d.Description,
                    customerName = d.CustomerName,
                    contactPerson = d.ContactPerson,
                    contactMobile = d.ContactMobile,
                    secondaryPhone = d.SecondaryPhone,
                    contactEmail = d.ContactEmail,
                    address = d.Address,
                    city = d.City,
                    state = d.State,
                    consultantName = d.ConsultantName,
                    productCategory = d.ProductCategory,
                    pmcName = d.PmcName,
                    quotationStatus = d.QuotationStatus,
                    orderStatus = d.OrderStatus,
                    gstin = d.Gstin,
                    customerRefNo = d.CustomerRefNo,
                    customerRefDate = d.CustomerRefDate,
                    createdByName = d.CreatedByName,
                    updatedAt = d.UpdatedAt,
                    createdAt = d.CreatedAt,
                    jobNo = d.JobNo,
                    quotationNumber = qInfo.QuotationNumber,
                    quotationOwnerName = qInfo.QuotationOwnerName,
                    reasonForLost = d.ReasonForLost
                };
            }).ToList()
            : items.Select(d =>
            {
                latestQuotes.TryGetValue(d.Id, out var qInfo);
                var accKey = d.AccountId ?? d.SourceId;
                var accName = (!string.IsNullOrWhiteSpace(accKey) && accountNames.TryGetValue(accKey, out var ln))
                    ? ln
                    : (d.LinkedAccountName ?? d.CustomerName);
                return (object)MapDealWithQuote(d, accName, qInfo.QuotationNumber, qInfo.QuotationOwnerName);
            }).ToList();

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

    private static object MapDealWithQuote(PgDeal d, string? accountName, string? quotationNumber, string? quotationOwnerName) => new
    {
        _id = d.Id,
        id = d.Id,
        dealNumber = d.DealNumber,
        dealName = d.DealName,
        title = d.Title,
        accountId = d.AccountId,
        accountNumber = d.AccountNumber,
        accountName,
        linkedAccountName = d.LinkedAccountName,
        linkedAccountNumber = d.LinkedAccountNumber,
        customerName = d.CustomerName,
        companyCustomerName = d.CustomerName ?? accountName ?? d.DealName,
        dealOwner = d.DealOwner,
        dealOwnerEmail = d.DealOwnerEmail,
        ownerUserId = d.OwnerUserId,
        ownerCode = d.OwnerCode,
        reassignedAt = d.ReassignedAt,
        dealDate = d.DealDate,
        projectName = d.ProjectName,
        dealType = d.DealType,
        dealValue = d.DealValue,
        poValue = d.PoValue,
        jobNo = d.JobNo,
        gstin = d.Gstin,
        orderStatus = d.OrderStatus,
        quotationStatus = d.QuotationStatus,
        status = d.Status,
        reasonForLost = d.ReasonForLost,
        lostDate = d.LostDate,
        wonDate = d.WonDate,
        statusDate = d.StatusDate,
        poConverted = d.PoConverted,
        poNumber = d.PoNumber,
        quotationNumber,
        quotationOwnerName,
        createdAt = d.CreatedAt,
        updatedAt = d.UpdatedAt
    };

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
        reasonForLost = d.ReasonForLost,
        lostDate = d.LostDate,
        wonDate = d.WonDate,
        statusDate = d.StatusDate,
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
