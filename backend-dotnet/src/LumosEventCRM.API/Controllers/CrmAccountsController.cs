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
[Route("api/sales-crm/accounts")]
public class CrmAccountsController : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };
    private readonly AppDbContext _db;

    public CrmAccountsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("meta/options")]
    public async Task<IActionResult> GetMetaOptions(CancellationToken ct)
    {
        var accounts = await _db.Leads.AsNoTracking()
            .Where(x => !x.IsDeleted)
            .ToListAsync(ct);

        return Ok(new
        {
            success = true,
            data = new
            {
                statuses = new[] { "new", "contacted", "qualified", "proposal", "negotiation", "won", "lost" },
                priorities = new[] { "Low", "Normal", "High", "Urgent" },
                categories = accounts.Select(x => x.AccountCategory).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct().OrderBy(x => x).ToList(),
                sources = accounts.Select(x => x.AccountSource).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct().OrderBy(x => x).ToList(),
                states = accounts.Select(x => x.State).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct().OrderBy(x => x).ToList()
            }
        });
    }

    [HttpGet("my")]
    public async Task<IActionResult> GetMyAccounts(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] string? priority,
        [FromQuery] string? category,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 50,
        CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        return await QueryAccountsAsync(search, status, priority, category, ownerFilterUser: user.IsAdmin ? null : user, page, limit, ct);
    }

    [HttpGet]
    [HttpGet("search")]
    public async Task<IActionResult> SearchAllAccounts(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] string? priority,
        [FromQuery] string? category,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 50,
        CancellationToken ct = default)
    {
        return await QueryAccountsAsync(search, status, priority, category, ownerFilterUser: null, page, limit, ct);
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

        var entity = new PgLeadAccount
        {
            Id = ObjectId.GenerateNewId().ToString(),
            AccountNo = nextNo,
            AccountNumber = GetString(body, "accountNumber") ?? nextNo.ToString(),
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
        SetIfPresent("productCategory", v => entity.ProductCategory = v);
        SetIfPresent("consultantName", v => entity.ConsultantName = v);
        SetIfPresent("pmcName", v => entity.PmcName = v);
        SetIfPresent("gstin", v => entity.Gstin = v);
        SetIfPresent("contactPerson", v => entity.ContactPerson = v);
        SetIfPresent("designation", v => entity.Designation = v);
        SetIfPresent("contactEmail", v => entity.ContactEmail = v);
        SetIfPresent("contactMobile", v => entity.ContactMobile = v);
        SetIfPresent("secondaryPhone", v => entity.SecondaryPhone = v);
        SetIfPresent("customerPriority", v => entity.CustomerPriority = v);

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
    public async Task<IActionResult> UpdateAccountStatus(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var status = GetString(body, "status");
        if (string.IsNullOrWhiteSpace(status))
            return BadRequest(new { success = false, message = "status is required." });

        var entity = await _db.Leads.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Account not found." });

        entity.Status = NormalizeStatus(status);
        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return Ok(new { success = true, message = "Account status updated.", data = MapAccount(entity) });
    }

    [HttpPatch("{id}/reassign")]
    public async Task<IActionResult> ReassignAccount(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var entity = await _db.Leads.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Account not found." });

        var newOwner = GetString(body, "accountOwner") ?? GetString(body, "ownerName");
        var newOwnerEmail = GetString(body, "accountOwnerEmail") ?? GetString(body, "ownerEmail");
        var newOwnerId = GetString(body, "ownerUserId");

        if (newOwner is not null) entity.AccountOwner = newOwner;
        if (newOwnerEmail is not null) entity.AccountOwnerEmail = newOwnerEmail;
        if (!string.IsNullOrWhiteSpace(newOwnerId)) entity.OwnerUserId = newOwnerId.Trim();
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Account reassigned.", data = MapAccount(entity) });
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

    private async Task<IActionResult> QueryAccountsAsync(
        string? search, string? status, string? priority, string? category,
        CurrentUserContext? ownerFilterUser, int page, int limit, CancellationToken ct)
    {
        page = Math.Max(1, page);
        limit = Math.Clamp(limit, 1, 500);

        IQueryable<PgLeadAccount> q = _db.Leads.AsNoTracking().Where(x => !x.IsDeleted);

        if (ownerFilterUser is not null)
        {
            q = q.Where(x =>
                x.AccountOwnerEmail == ownerFilterUser.Email ||
                x.CreatedByEmail == ownerFilterUser.Email ||
                x.AccountOwner == ownerFilterUser.Name ||
                x.OwnerUserId == ownerFilterUser.Id ||
                x.CreatedBy == ownerFilterUser.Id);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            q = q.Where(x =>
                x.AccountName.ToLower().Contains(s) ||
                (x.CustomerName != null && x.CustomerName.ToLower().Contains(s)) ||
                (x.AccountNumber != null && x.AccountNumber.ToLower().Contains(s)) ||
                (x.ContactPerson != null && x.ContactPerson.ToLower().Contains(s)) ||
                (x.ContactMobile != null && x.ContactMobile.ToLower().Contains(s)) ||
                (x.ContactEmail != null && x.ContactEmail.ToLower().Contains(s)));
        }

        if (!string.IsNullOrWhiteSpace(status) && status != "all")
        {
            var norm = NormalizeStatus(status);
            q = q.Where(x => x.Status == norm);
        }

        if (!string.IsNullOrWhiteSpace(priority) && priority != "all")
            q = q.Where(x => x.CustomerPriority == priority);

        if (!string.IsNullOrWhiteSpace(category) && category != "all")
            q = q.Where(x => x.AccountCategory == category);

        var total = await q.LongCountAsync(ct);
        var items = await q
            .OrderByDescending(x => x.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync(ct);

        var totalPages = (int)Math.Ceiling(total / (double)limit);
        var mapped = items.Select(MapAccount).ToList();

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
        contactPerson = a.ContactPerson,
        designation = a.Designation,
        contactEmail = a.ContactEmail,
        contactMobile = a.ContactMobile,
        secondaryPhone = a.SecondaryPhone,
        contacts = DeserializeContacts(a.ContactsJson),
        status = a.Status,
        stage = a.Status,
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
