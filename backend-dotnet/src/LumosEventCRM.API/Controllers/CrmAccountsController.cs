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
[Route("api/sales-crm/accounts")]
public class CrmAccountsController : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };
    private readonly AppDbContext _db;
    private readonly IAccountReassignmentService _reassignmentService;
    private readonly IAccountStatusService _statusService;

    public CrmAccountsController(
        AppDbContext db,
        IAccountReassignmentService reassignmentService,
        IAccountStatusService statusService)
    {
        _db = db;
        _reassignmentService = reassignmentService;
        _statusService = statusService;
    }

    public sealed class AccountFilterQuery
    {
        public string? Search { get; set; }
        public string? Status { get; set; }
        public string? Stages { get; set; }
        public string? Priority { get; set; }
        public string? Category { get; set; }
        public string? Categories { get; set; }
        public string? Owners { get; set; }
        public string? AccountTypes { get; set; }
        public string? Sources { get; set; }
        public string? Industries { get; set; }
        public string? States { get; set; }
        public string? Cities { get; set; }
        public string? GstinAvailability { get; set; }
        public string? OrderStatuses { get; set; }
        public string? QuotationStatuses { get; set; }
        public string? ProjectName { get; set; }
        public string? ProductCategories { get; set; }
        public string? ProjectLocations { get; set; }
        public string? Consultants { get; set; }
        public string? PmcNames { get; set; }
        public double? PoValueMin { get; set; }
        public double? PoValueMax { get; set; }
        public string? PoValueAvailability { get; set; }
        public double? DealValueMin { get; set; }
        public double? DealValueMax { get; set; }
        public string? MobileAvailability { get; set; }
        public string? EmailAvailability { get; set; }
        public string? RemarkAvailability { get; set; }
        public int? AgeingMin { get; set; }
        public int? AgeingMax { get; set; }
        public DateTime? AccountDateFrom { get; set; }
        public DateTime? AccountDateTo { get; set; }
        public DateTime? CreatedDateFrom { get; set; }
        public DateTime? CreatedDateTo { get; set; }
        public string? SortBy { get; set; }
        public string? SortDir { get; set; }
        public bool OnlyMine { get; set; }
        public int Page { get; set; } = 1;
        public int Limit { get; set; } = 25;
    }

    [HttpGet("meta/options")]
    public async Task<IActionResult> GetMetaOptions(CancellationToken ct)
    {
        var categories = await _db.Leads.AsNoTracking().Where(x => !x.IsDeleted && x.AccountCategory != null && x.AccountCategory != "").Select(x => x.AccountCategory!).Distinct().OrderBy(x => x).ToListAsync(ct);
        var sources = await _db.Leads.AsNoTracking().Where(x => !x.IsDeleted && x.AccountSource != null && x.AccountSource != "").Select(x => x.AccountSource!).Distinct().OrderBy(x => x).ToListAsync(ct);
        var states = await _db.Leads.AsNoTracking().Where(x => !x.IsDeleted && x.State != null && x.State != "").Select(x => x.State!).Distinct().OrderBy(x => x).ToListAsync(ct);

        return Ok(new
        {
            success = true,
            data = new
            {
                statuses = new[] { "new", "contacted", "qualified", "proposal", "negotiation", "won", "lost" },
                priorities = new[] { "Low", "Normal", "High", "Urgent" },
                categories,
                sources,
                states
            }
        });
    }

    [HttpGet("facets")]
    [HttpGet("filter-options")]
    public async Task<IActionResult> GetFilterOptions([FromQuery] AccountFilterQuery filter, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var ownerFilterUser = filter.OnlyMine ? user : null;
        var baseQuery = BuildFilteredLeadsQuery(filter, ownerFilterUser);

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

        var owners = await baseQuery
            .Where(x => x.AccountOwner != null && x.AccountOwner != "")
            .GroupBy(x => x.AccountOwner!)
            .Select(g => new { value = g.Key, label = g.Key, count = g.Count() })
            .OrderBy(x => x.label)
            .Take(100)
            .ToListAsync(ct);

        var categories = await GroupFacetAsync(baseQuery.Select(x => x.AccountCategory), ct);
        var accountTypes = await GroupFacetAsync(baseQuery.Select(x => x.CustomerType), ct);
        var sources = await GroupFacetAsync(baseQuery.Select(x => x.AccountSource), ct);
        var industries = await GroupFacetAsync(baseQuery.Select(x => x.VerticalName ?? x.IndustryType), ct);
        var states = await GroupFacetAsync(baseQuery.Select(x => x.State), ct);
        var cities = await GroupFacetAsync(baseQuery.Select(x => x.City), ct);
        var stages = await GroupFacetAsync(baseQuery.Select(x => x.Status), ct);
        var orderStatuses = await GroupFacetAsync(baseQuery.Select(x => x.OrderStatus), ct);
        var quotationStatuses = await GroupFacetAsync(baseQuery.Select(x => x.QuotationStatus), ct);
        var productCategories = await GroupFacetAsync(baseQuery.Select(x => x.ProductCategory), ct);
        var consultants = await GroupFacetAsync(baseQuery.Select(x => x.ConsultantName), ct);
        var pmcNames = await GroupFacetAsync(baseQuery.Select(x => x.PmcName), ct);

        var availability = new
        {
            gstin = new
            {
                available = await baseQuery.CountAsync(x => x.Gstin != null && x.Gstin != "", ct),
                notAvailable = await baseQuery.CountAsync(x => x.Gstin == null || x.Gstin == "", ct)
            },
            poValue = new
            {
                available = await baseQuery.CountAsync(x => x.PoValue > 0, ct),
                notAvailable = await baseQuery.CountAsync(x => x.PoValue <= 0, ct)
            },
            mobile = new
            {
                available = await baseQuery.CountAsync(x => x.ContactMobile != null && x.ContactMobile != "", ct),
                notAvailable = await baseQuery.CountAsync(x => x.ContactMobile == null || x.ContactMobile == "", ct)
            },
            email = new
            {
                available = await baseQuery.CountAsync(x => x.ContactEmail != null && x.ContactEmail != "", ct),
                notAvailable = await baseQuery.CountAsync(x => x.ContactEmail == null || x.ContactEmail == "", ct)
            },
            remark = new
            {
                available = await baseQuery.CountAsync(x => x.Remark != null && x.Remark != "", ct),
                notAvailable = await baseQuery.CountAsync(x => x.Remark == null || x.Remark == "", ct)
            }
        };

        return Ok(new
        {
            success = true,
            data = new
            {
                owners,
                categories,
                accountTypes,
                sources,
                industries,
                states,
                cities,
                stages,
                orderStatuses,
                quotationStatuses,
                productCategories,
                consultants,
                pmcNames,
                availability
            }
        });
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyAccounts([FromQuery] AccountFilterQuery filter, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        return await QueryAccountsAsync(filter, ownerFilterUser: user, isSearchNonAdmin: false, ct);
    }

    [HttpGet]
    [HttpGet("search")]
    public async Task<IActionResult> SearchAllAccounts([FromQuery] AccountFilterQuery filter, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var isSearchNonAdmin = user is not null && !user.IsAdmin;
        return await QueryAccountsAsync(filter, ownerFilterUser: null, isSearchNonAdmin: isSearchNonAdmin, ct);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetAccountById(string id, CancellationToken ct)
    {
        var account = await _db.Leads.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (account is null)
            return NotFound(new { success = false, message = "Account not found." });

        var linkedDeals = await _db.Deals.AsNoTracking()
            .Where(x => x.SourceId == id || x.AccountId == id)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(ct);

        var mapped = MapAccount(account);
        return Ok(new
        {
            success = true,
            account = mapped,
            linkedDeals = linkedDeals.Select(CrmDealsController.MapDeal).ToList(),
            data = mapped
        });
    }

    [HttpPost]
    public async Task<IActionResult> CreateAccount([FromBody] JsonElement body, CancellationToken ct)
    {
        var accountName = GetString(body, "accountName");
        if (string.IsNullOrWhiteSpace(accountName)) accountName = GetString(body, "customerName");
        if (string.IsNullOrWhiteSpace(accountName))
            return BadRequest(new { success = false, message = "accountName is required." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var nextNo = await _db.Database.SqlQueryRaw<long>("SELECT nextval('seq_leads_account_no') AS \"Value\"").FirstAsync(ct);

        var rawOwner = GetString(body, "accountOwner");
        var ownerName = string.IsNullOrWhiteSpace(rawOwner) ? user.Name : rawOwner.Trim();
        var rawOwnerEmail = GetString(body, "accountOwnerEmail");
        var ownerEmail = string.IsNullOrWhiteSpace(rawOwnerEmail) ? user.Email : rawOwnerEmail.Trim();
        var rawOwnerId = GetString(body, "ownerUserId");
        var ownerIdStr = string.IsNullOrWhiteSpace(rawOwnerId) ? user.Id : rawOwnerId.Trim();

        var creatorOwnerCode = await _db.Users.AsNoTracking()
            .Where(u => u.Id == user.Id)
            .Select(u => u.OwnerCode)
            .FirstOrDefaultAsync(ct);

        var entity = new PgLeadAccount
        {
            Id = ObjectId.GenerateNewId().ToString(),
            AccountNo = nextNo,
            AccountNumber = GetString(body, "accountNumber") ?? (creatorOwnerCode > 0 ? creatorOwnerCode.ToString() : nextNo.ToString()),
            OwnerCode = creatorOwnerCode > 0 ? creatorOwnerCode : null,
            AccountName = accountName.Trim(),
            CustomerName = GetString(body, "customerName") ?? accountName.Trim(),
            VerticalName = GetString(body, "verticalName"),
            AccountOwner = ownerName,
            AccountOwnerEmail = ownerEmail,
            OwnerUserId = ownerIdStr,
            AccountCategory = GetString(body, "accountCategory"),
            AccountSource = GetString(body, "accountSource"),
            IndustryType = GetString(body, "industryType"),
            CustomerType = GetString(body, "customerType"),
            State = GetString(body, "state"),
            City = GetString(body, "city"),
            Pincode = GetString(body, "pincode"),
            Address = GetString(body, "address"),
            Remark = GetString(body, "remark"),
            AccountDate = GetDateTime(body, "accountDate") ?? now,
            ConsultantName = GetString(body, "consultantName"),
            InquiryRefNo = GetString(body, "inquiryRefNo"),
            InquiryRefDate = GetDateTime(body, "inquiryRefDate"),
            ProjectName = GetString(body, "projectName"),
            ProjectType = GetString(body, "projectType"),
            ProductCategory = GetString(body, "productCategory"),
            DealValue = GetDouble(body, "dealValue") ?? 0,
            PoValue = GetDouble(body, "poValue") ?? 0,
            PmcName = GetString(body, "pmcName"),
            ExpectedClosureDate = GetDateTime(body, "expectedClosureDate"),
            Probability = GetDouble(body, "probability") ?? 0,
            Gstin = GetString(body, "gstin"),
            ContactPerson = GetString(body, "contactPerson"),
            Designation = GetString(body, "designation"),
            ContactEmail = GetString(body, "contactEmail"),
            ContactMobile = GetString(body, "contactMobile"),
            SecondaryPhone = GetString(body, "secondaryPhone"),
            ContactsJson = JsonSerializer.Serialize(ParseContacts(body)),
            Status = NormalizeStatus(GetString(body, "status")),
            CustomerPriority = GetString(body, "customerPriority") ?? "Normal",
            FormType = GetString(body, "formType") ?? "account",
            IsDeleted = false,
            CreatedBy = user.Id,
            CreatedByName = user.Name,
            CreatedByEmail = user.Email,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Leads.Add(entity);
        await _db.SaveChangesAsync(ct);

        var mapped = MapAccount(entity);
        return StatusCode(201, new { success = true, message = "Account created successfully.", account = mapped, data = mapped });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateAccount(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var entity = await _db.Leads.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Account not found." });

        void SetIfPresent(string key, Action<string> setter)
        {
            var v = GetString(body, key);
            if (v is not null) setter(v);
        }

        SetIfPresent("accountName", v => entity.AccountName = v.Trim());
        SetIfPresent("customerName", v => entity.CustomerName = v.Trim());
        SetIfPresent("verticalName", v => entity.VerticalName = v);
        SetIfPresent("accountOwner", v => entity.AccountOwner = v);
        SetIfPresent("accountOwnerEmail", v => entity.AccountOwnerEmail = v);
        SetIfPresent("accountCategory", v => entity.AccountCategory = v);
        SetIfPresent("accountSource", v => entity.AccountSource = v);
        SetIfPresent("industryType", v => entity.IndustryType = v);
        SetIfPresent("customerType", v => entity.CustomerType = v);
        SetIfPresent("state", v => entity.State = v);
        SetIfPresent("city", v => entity.City = v);
        SetIfPresent("pincode", v => entity.Pincode = v);
        SetIfPresent("address", v => entity.Address = v);
        SetIfPresent("remark", v => entity.Remark = v);
        SetIfPresent("projectName", v => entity.ProjectName = v);
        SetIfPresent("projectType", v => entity.ProjectType = v);
        SetIfPresent("productCategory", v => entity.ProductCategory = v);
        SetIfPresent("consultantName", v => entity.ConsultantName = v);
        SetIfPresent("pmcName", v => entity.PmcName = v);
        SetIfPresent("gstin", v => entity.Gstin = v);
        SetIfPresent("jobNo", v => entity.JobNo = v);
        SetIfPresent("orderStatus", v => entity.OrderStatus = v);
        SetIfPresent("quotationStatus", v => entity.QuotationStatus = v);
        SetIfPresent("reasonForLost", v => entity.ReasonForLost = v);
        SetIfPresent("customerRefNo", v => entity.CustomerRefNo = v);
        SetIfPresent("inquiryRefNo", v => entity.InquiryRefNo = v);
        SetIfPresent("description", v => entity.Description = v);
        SetIfPresent("contactPerson", v => entity.ContactPerson = v);
        SetIfPresent("designation", v => entity.Designation = v);
        SetIfPresent("contactEmail", v => entity.ContactEmail = v);
        SetIfPresent("contactMobile", v => entity.ContactMobile = v);
        SetIfPresent("secondaryPhone", v => entity.SecondaryPhone = v);
        SetIfPresent("customerPriority", v => entity.CustomerPriority = v);

        var custRefDate = GetDateTime(body, "customerRefDate");
        if (custRefDate.HasValue) entity.CustomerRefDate = custRefDate;
        var inqRefDate = GetDateTime(body, "inquiryRefDate");
        if (inqRefDate.HasValue) entity.InquiryRefDate = inqRefDate;
        var expClosure = GetDateTime(body, "expectedClosureDate");
        if (expClosure.HasValue) entity.ExpectedClosureDate = expClosure;

        var status = GetString(body, "status");
        if (status is not null) entity.Status = NormalizeStatus(status);

        var dv = GetDouble(body, "dealValue");
        if (dv.HasValue) entity.DealValue = dv.Value;
        var pv = GetDouble(body, "poValue");
        if (pv.HasValue) entity.PoValue = pv.Value;

        if (body.ValueKind == JsonValueKind.Object && body.TryGetProperty("contacts", out var contactsProp) && contactsProp.ValueKind == JsonValueKind.Array)
            entity.ContactsJson = JsonSerializer.Serialize(ParseContacts(body));

        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var mapped = MapAccount(entity);
        return Ok(new { success = true, message = "Account updated successfully.", account = mapped, data = mapped });
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateAccountStatus(string id, [FromBody] InlineAccountStatusRequest req, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var actor = new ReassignmentActorContext(current.Id, current.Name, current.Email, current.Role, current.OwnerCode, false);
        try
        {
            var updated = await _statusService.UpdateInlineStatusAsync(id, req, actor, ct);
            return Ok(new { success = true, message = "Account status updated.", data = MapAccount(updated) });
        }
        catch (ReassignmentForbiddenException) { return Forbid(); }
        catch (ReassignmentNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
        catch (ReassignmentValidationException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpPatch("{id}/change-status")]
    public async Task<IActionResult> ChangeAccountStatus(string id, [FromBody] ChangeAccountStatusRequest req, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var actor = new ReassignmentActorContext(current.Id, current.Name, current.Email, current.Role, current.OwnerCode, false);
        try
        {
            var updated = await _statusService.ChangeStatusAsync(id, req, actor, ct);
            return Ok(new { success = true, message = "Account status changed.", data = MapAccount(updated) });
        }
        catch (ReassignmentForbiddenException) { return Forbid(); }
        catch (ReassignmentNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
        catch (ReassignmentValidationException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpPatch("{id}/po-value")]
    public async Task<IActionResult> UpdateAccountPoValue(string id, [FromBody] UpdateAccountPoValueRequest req, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var actor = new ReassignmentActorContext(current.Id, current.Name, current.Email, current.Role, current.OwnerCode, false);
        try
        {
            var updated = await _statusService.UpdatePoValueAsync(id, req, actor, ct);
            return Ok(new { success = true, message = "PO Value saved.", data = MapAccount(updated) });
        }
        catch (ReassignmentForbiddenException) { return Forbid(); }
        catch (ReassignmentNotFoundException ex) { return NotFound(new { success = false, message = ex.Message }); }
        catch (ReassignmentValidationException ex) { return BadRequest(new { success = false, message = ex.Message }); }
    }

    [HttpPatch("{id}/reassign")]
    public async Task<IActionResult> ReassignAccount(string id, [FromBody] ReassignAccountRequest req, CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { success = false, message = "Unauthorized." });

        var hasPerm = User.Claims.Any(c => c.Type == "permission" && c.Value == "accounts.reassign");
        var actor = new ReassignmentActorContext(current.Id, current.Name, current.Email, current.Role, current.OwnerCode, hasPerm);

        try
        {
            var updated = await _reassignmentService.ReassignAsync(id, req, actor, ct);
            return Ok(new { success = true, message = "Account reassigned.", data = MapAccount(updated) });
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

    [HttpGet("{id}/ownership-history")]
    public async Task<IActionResult> GetAccountOwnershipHistory(string id, CancellationToken ct)
    {
        var items = await _db.AccountOwnershipHistories.AsNoTracking()
            .Where(x => x.AccountId == id)
            .OrderByDescending(x => x.ReassignedAt)
            .Take(50)
            .ToListAsync(ct);

        return Ok(new { success = true, items, data = items });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> SoftDeleteAccount(string id, CancellationToken ct)
    {
        var entity = await _db.Leads.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Account not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;
        entity.IsDeleted = true;
        entity.DeletedAt = now;
        entity.DeletedBy = user.Id;
        entity.UpdatedAt = now;

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Account deleted successfully." });
    }

    [HttpPost("{id}/convert-to-deal")]
    public async Task<IActionResult> ConvertAccountToDeal(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var account = await _db.Leads.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (account is null)
            return NotFound(new { success = false, message = "Account not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;
        var nextDealSeq = await _db.Database.SqlQueryRaw<long>("SELECT nextval('seq_deals_number') AS \"Value\"").FirstAsync(ct);
        var dealNo = $"DEAL-{nextDealSeq}";

        var deal = new PgDeal
        {
            Id = ObjectId.GenerateNewId().ToString(),
            DealNumber = dealNo,
            DealName = GetString(body, "dealName") ?? account.ProjectName ?? account.AccountName,
            Title = GetString(body, "title") ?? account.AccountName,
            AccountId = account.Id,
            AccountNumber = account.AccountNumber ?? account.AccountNo?.ToString(),
            LinkedAccountName = account.AccountName,
            LinkedAccountNumber = account.AccountNumber ?? account.AccountNo?.ToString(),
            CustomerName = account.CustomerName ?? account.AccountName,
            SourceType = "lead",
            SourceId = account.Id,
            DealOwner = account.AccountOwner ?? user.Name,
            DealOwnerEmail = account.AccountOwnerEmail ?? user.Email,
            OwnerUserId = account.OwnerUserId ?? user.Id,
            DealDate = now,
            ProjectName = account.ProjectName,
            DealType = GetString(body, "dealType") ?? account.DealType,
            Description = GetString(body, "description") ?? account.Description,
            DealValue = GetDouble(body, "dealValue") ?? account.DealValue,
            PoValue = account.PoValue,
            Currency = "INR",
            Status = "new",
            Probability = 10,
            ProductCategory = account.ProductCategory,
            ConsultantName = account.ConsultantName,
            PmcName = account.PmcName,
            Address = account.Address,
            City = account.City,
            State = account.State,
            Gstin = account.Gstin,
            ContactPerson = account.ContactPerson,
            Designation = account.Designation,
            ContactEmail = account.ContactEmail,
            ContactMobile = account.ContactMobile,
            SecondaryPhone = account.SecondaryPhone,
            ContactsJson = account.ContactsJson,
            CreatedBy = user.Id,
            CreatedByName = user.Name,
            CreatedByEmail = user.Email,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Deals.Add(deal);
        account.Status = "qualified";
        account.UpdatedAt = now;

        await _db.SaveChangesAsync(ct);
        return StatusCode(201, new { success = true, message = "Converted account to deal.", data = CrmDealsController.MapDeal(deal) });
    }

    private static List<string> SplitCsv(string? raw) =>
        string.IsNullOrWhiteSpace(raw)
            ? new List<string>()
            : raw.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
                 .Where(v => !string.IsNullOrWhiteSpace(v) && !string.Equals(v, "all", StringComparison.OrdinalIgnoreCase))
                 .Distinct(StringComparer.OrdinalIgnoreCase)
                 .ToList();

    private IQueryable<PgLeadAccount> BuildFilteredLeadsQuery(AccountFilterQuery filter, CurrentUserContext? ownerFilterUser)
    {
        IQueryable<PgLeadAccount> q = _db.Leads.AsNoTracking().Where(x => !x.IsDeleted);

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
                x.AccountName.ToLower().Contains(s) ||
                (x.CustomerName != null && x.CustomerName.ToLower().Contains(s)) ||
                (x.AccountNumber != null && x.AccountNumber.ToLower().Contains(s)) ||
                (x.ProjectName != null && x.ProjectName.ToLower().Contains(s)) ||
                (x.ContactPerson != null && x.ContactPerson.ToLower().Contains(s)) ||
                (x.ContactMobile != null && x.ContactMobile.ToLower().Contains(s)) ||
                (x.ContactEmail != null && x.ContactEmail.ToLower().Contains(s)));
        }

        var stages = SplitCsv(filter.Stages ?? filter.Status).Select(NormalizeStatus).ToList();
        if (stages.Count > 0)
            q = q.Where(x => stages.Contains(x.Status));

        if (!string.IsNullOrWhiteSpace(filter.Priority) && filter.Priority != "all")
            q = q.Where(x => x.CustomerPriority == filter.Priority);

        var categories = SplitCsv(filter.Categories ?? filter.Category);
        if (categories.Count > 0)
            q = q.Where(x => x.AccountCategory != null && categories.Contains(x.AccountCategory));

        var owners = SplitCsv(filter.Owners);
        if (owners.Count > 0)
            q = q.Where(x => (x.AccountOwner != null && owners.Contains(x.AccountOwner)) || (x.OwnerUserId != null && owners.Contains(x.OwnerUserId)));

        var accountTypes = SplitCsv(filter.AccountTypes);
        if (accountTypes.Count > 0)
            q = q.Where(x => x.CustomerType != null && accountTypes.Contains(x.CustomerType));

        var sources = SplitCsv(filter.Sources);
        if (sources.Count > 0)
            q = q.Where(x => x.AccountSource != null && sources.Contains(x.AccountSource));

        var industries = SplitCsv(filter.Industries);
        if (industries.Count > 0)
            q = q.Where(x => (x.VerticalName != null && industries.Contains(x.VerticalName)) || (x.IndustryType != null && industries.Contains(x.IndustryType)));

        var states = SplitCsv(filter.States);
        if (states.Count > 0)
            q = q.Where(x => x.State != null && states.Contains(x.State));

        var cities = SplitCsv(filter.Cities ?? filter.ProjectLocations);
        if (cities.Count > 0)
            q = q.Where(x => (x.City != null && cities.Contains(x.City)) || (x.State != null && cities.Contains(x.State)));

        if (string.Equals(filter.GstinAvailability, "available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.Gstin != null && x.Gstin != "");
        else if (string.Equals(filter.GstinAvailability, "not_available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.Gstin == null || x.Gstin == "");

        var orderStatuses = SplitCsv(filter.OrderStatuses);
        if (orderStatuses.Count > 0)
            q = q.Where(x => x.OrderStatus != null && orderStatuses.Contains(x.OrderStatus));

        var quotationStatuses = SplitCsv(filter.QuotationStatuses);
        if (quotationStatuses.Count > 0)
            q = q.Where(x => x.QuotationStatus != null && quotationStatuses.Contains(x.QuotationStatus));

        if (!string.IsNullOrWhiteSpace(filter.ProjectName))
        {
            var pn = filter.ProjectName.Trim().ToLower();
            q = q.Where(x => x.ProjectName != null && x.ProjectName.ToLower().Contains(pn));
        }

        var productCats = SplitCsv(filter.ProductCategories);
        if (productCats.Count > 0)
            q = q.Where(x => x.ProductCategory != null && productCats.Contains(x.ProductCategory));

        var consultants = SplitCsv(filter.Consultants);
        if (consultants.Count > 0)
            q = q.Where(x => x.ConsultantName != null && consultants.Contains(x.ConsultantName));

        var pmcNames = SplitCsv(filter.PmcNames);
        if (pmcNames.Count > 0)
            q = q.Where(x => x.PmcName != null && pmcNames.Contains(x.PmcName));

        if (filter.PoValueMin.HasValue) q = q.Where(x => x.PoValue >= filter.PoValueMin.Value);
        if (filter.PoValueMax.HasValue) q = q.Where(x => x.PoValue <= filter.PoValueMax.Value);
        if (string.Equals(filter.PoValueAvailability, "available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.PoValue > 0);
        else if (string.Equals(filter.PoValueAvailability, "not_available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.PoValue <= 0);

        if (filter.DealValueMin.HasValue) q = q.Where(x => x.DealValue >= filter.DealValueMin.Value);
        if (filter.DealValueMax.HasValue) q = q.Where(x => x.DealValue <= filter.DealValueMax.Value);

        if (string.Equals(filter.MobileAvailability, "available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.ContactMobile != null && x.ContactMobile != "");
        else if (string.Equals(filter.MobileAvailability, "not_available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.ContactMobile == null || x.ContactMobile == "");

        if (string.Equals(filter.EmailAvailability, "available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.ContactEmail != null && x.ContactEmail != "");
        else if (string.Equals(filter.EmailAvailability, "not_available", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.ContactEmail == null || x.ContactEmail == "");

        if (string.Equals(filter.RemarkAvailability, "has_remark", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.Remark != null && x.Remark != "");
        else if (string.Equals(filter.RemarkAvailability, "no_remark", StringComparison.OrdinalIgnoreCase))
            q = q.Where(x => x.Remark == null || x.Remark == "");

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

        if (filter.AccountDateFrom.HasValue)
        {
            var from = DateTime.SpecifyKind(filter.AccountDateFrom.Value.Date, DateTimeKind.Utc);
            q = q.Where(x => (x.AccountDate ?? x.CreatedAt) >= from);
        }
        if (filter.AccountDateTo.HasValue)
        {
            var to = DateTime.SpecifyKind(filter.AccountDateTo.Value.Date.AddDays(1), DateTimeKind.Utc);
            q = q.Where(x => (x.AccountDate ?? x.CreatedAt) < to);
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

        return q;
    }

    private async Task<IActionResult> QueryAccountsAsync(
        AccountFilterQuery filter, CurrentUserContext? ownerFilterUser, bool isSearchNonAdmin, CancellationToken ct)
    {
        var page = Math.Max(1, filter.Page);
        var limit = Math.Clamp(filter.Limit <= 0 ? 25 : filter.Limit, 1, 200);

        var q = BuildFilteredLeadsQuery(filter, ownerFilterUser);

        var total = await q.LongCountAsync(ct);

        var asc = string.Equals(filter.SortDir, "asc", StringComparison.OrdinalIgnoreCase);
        q = (filter.SortBy ?? "createdAt").ToLowerInvariant() switch
        {
            "accountname" => asc ? q.OrderBy(x => x.AccountName) : q.OrderByDescending(x => x.AccountName),
            "accountdate" => asc ? q.OrderBy(x => x.AccountDate ?? x.CreatedAt) : q.OrderByDescending(x => x.AccountDate ?? x.CreatedAt),
            "povalue" => asc ? q.OrderBy(x => x.PoValue) : q.OrderByDescending(x => x.PoValue),
            "status" => asc ? q.OrderBy(x => x.Status) : q.OrderByDescending(x => x.Status),
            "accountowner" => asc ? q.OrderBy(x => x.AccountOwner) : q.OrderByDescending(x => x.AccountOwner),
            "accountnumber" => asc ? q.OrderBy(x => x.AccountNumber) : q.OrderByDescending(x => x.AccountNumber),
            _ => asc ? q.OrderBy(x => x.CreatedAt) : q.OrderByDescending(x => x.CreatedAt)
        };

        var items = await q
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync(ct);

        var accountIds = items.Select(x => x.Id).ToList();
        var latestQuotes = accountIds.Count == 0
            ? new Dictionary<string, (string? QuotationNumber, string? QuotationOwnerName)>()
            : (await _db.CrmQuotations.AsNoTracking()
                .Where(qt => qt.EntityType == "account" && accountIds.Contains(qt.EntityId))
                .OrderByDescending(qt => qt.CreatedAt)
                .Select(qt => new { qt.EntityId, qt.QuotationNumber, qt.AccountOwner, qt.CreatedByName })
                .ToListAsync(ct))
                .GroupBy(qt => qt.EntityId)
                .ToDictionary(g => g.Key, g => (QuotationNumber: (string?)g.First().QuotationNumber, QuotationOwnerName: (string?)(g.First().AccountOwner ?? g.First().CreatedByName)));

        var totalPages = (int)Math.Ceiling(total / (double)limit);
        var mapped = isSearchNonAdmin
            ? items.Select(a =>
            {
                latestQuotes.TryGetValue(a.Id, out var qInfo);
                return (object)new
                {
                    id = a.Id,
                    _id = a.Id,
                    accountNumber = a.AccountNumber ?? a.AccountNo?.ToString(),
                    name = a.AccountName,
                    accountName = a.AccountName,
                    accountDate = a.AccountDate ?? a.CreatedAt,
                    accountOwner = a.AccountOwner,
                    ownerCode = a.OwnerCode,
                    status = a.Status,
                    projectName = a.ProjectName,
                    verticalName = a.VerticalName,
                    accountSource = a.AccountSource,
                    customerName = a.CustomerName,
                    consultantName = a.ConsultantName,
                    customerType = a.CustomerType,
                    industryType = a.IndustryType,
                    state = a.State,
                    city = a.City,
                    address = a.Address,
                    gstin = a.Gstin,
                    remark = a.Remark,
                    dealDate = a.DealDate,
                    dealType = a.DealType,
                    dealOwner = a.DealOwner,
                    productCategory = a.ProductCategory,
                    dealValue = a.DealValue,
                    poValue = a.PoValue,
                    probability = a.Probability,
                    expectedClosureDate = a.ExpectedClosureDate,
                    pmcName = a.PmcName,
                    inquiryRefNo = a.InquiryRefNo,
                    inquiryRefDate = a.InquiryRefDate,
                    customerRefNo = a.CustomerRefNo,
                    customerRefDate = a.CustomerRefDate,
                    jobNo = a.JobNo,
                    quotationStatus = a.QuotationStatus,
                    orderStatus = a.OrderStatus,
                    description = a.Description,
                    createdAt = a.CreatedAt,
                    quotationNumber = qInfo.QuotationNumber,
                    quotationOwnerName = qInfo.QuotationOwnerName
                };
            }).ToList()
            : items.Select(a =>
            {
                latestQuotes.TryGetValue(a.Id, out var qInfo);
                return (object)MapAccountWithQuote(a, qInfo.QuotationNumber, qInfo.QuotationOwnerName);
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

    private static object MapAccountWithQuote(PgLeadAccount a, string? quotationNumber, string? quotationOwnerName) => new
    {
        _id = a.Id,
        id = a.Id,
        accountNo = a.AccountNo,
        accountNumber = a.AccountNumber ?? a.AccountNo?.ToString(),
        accountName = a.AccountName,
        name = a.AccountName,
        customerName = a.CustomerName,
        verticalName = a.VerticalName,
        accountOwner = a.AccountOwner,
        accountOwnerEmail = a.AccountOwnerEmail,
        ownerUserId = a.OwnerUserId,
        ownerCode = a.OwnerCode,
        reassignedAt = a.ReassignedAt,
        accountCategory = a.AccountCategory,
        accountSource = a.AccountSource,
        industryType = a.IndustryType,
        customerType = a.CustomerType,
        state = a.State,
        city = a.City,
        pincode = a.Pincode,
        address = a.Address,
        remark = a.Remark,
        accountDate = a.AccountDate,
        projectName = a.ProjectName,
        productCategory = a.ProductCategory,
        dealValue = a.DealValue,
        poValue = a.PoValue,
        contactPerson = a.ContactPerson,
        contactEmail = a.ContactEmail,
        contactMobile = a.ContactMobile,
        status = a.Status,
        customerPriority = a.CustomerPriority,
        quotationNumber,
        quotationOwnerName,
        createdAt = a.CreatedAt,
        updatedAt = a.UpdatedAt
    };

    public static object MapAccount(PgLeadAccount a) => new
    {
        _id = a.Id,
        id = a.Id,
        accountNo = a.AccountNo,
        accountNumber = a.AccountNumber ?? a.AccountNo?.ToString(),
        accountName = a.AccountName,
        customerName = a.CustomerName,
        verticalName = a.VerticalName,
        accountOwner = a.AccountOwner,
        accountOwnerEmail = a.AccountOwnerEmail,
        ownerUserId = a.OwnerUserId,
        accountCategory = a.AccountCategory,
        accountSource = a.AccountSource,
        industryType = a.IndustryType,
        customerType = a.CustomerType,
        state = a.State,
        city = a.City,
        pincode = a.Pincode,
        address = a.Address,
        remark = a.Remark,
        accountDate = a.AccountDate,
        consultantName = a.ConsultantName,
        inquiryRefNo = a.InquiryRefNo,
        inquiryRefDate = a.InquiryRefDate,
        projectName = a.ProjectName,
        projectType = a.ProjectType,
        productCategory = a.ProductCategory,
        dealValue = a.DealValue,
        poValue = a.PoValue,
        pmcName = a.PmcName,
        expectedClosureDate = a.ExpectedClosureDate,
        probability = a.Probability,
        gstin = a.Gstin,
        jobNo = a.JobNo,
        orderStatus = a.OrderStatus,
        quotationStatus = a.QuotationStatus,
        contactPerson = a.ContactPerson,
        designation = a.Designation,
        contactEmail = a.ContactEmail,
        contactMobile = a.ContactMobile,
        secondaryPhone = a.SecondaryPhone,
        contacts = DeserializeContacts(a.ContactsJson),
        status = a.Status,
        reasonForLost = a.ReasonForLost,
        lostDate = a.LostDate,
        wonDate = a.WonDate,
        statusDate = a.StatusDate,
        customerPriority = a.CustomerPriority,
        formType = a.FormType,
        createdByName = a.CreatedByName,
        createdByEmail = a.CreatedByEmail,
        createdAt = a.CreatedAt,
        updatedAt = a.UpdatedAt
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
