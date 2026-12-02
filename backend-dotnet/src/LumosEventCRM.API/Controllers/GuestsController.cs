using System.Text.Json;
using System.Text.RegularExpressions;
using LumosEventCRM.API.Security;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using LumosEventCRM.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Route("api/guests")]
public class GuestsController : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };
    private readonly AppDbContext _db;
    private readonly IGuestExportService _exportService;

    public GuestsController(AppDbContext db, IGuestExportService exportService)
    {
        _db = db;
        _exportService = exportService;
    }

    [HttpPost]
    [AllowAnonymous]
    public async Task<IActionResult> CreateGuest([FromBody] JsonElement body, CancellationToken ct)
    {
        var currentUser = User.Identity?.IsAuthenticated == true ? User.ToCurrentUser() : null;

        var guestName = GetNestedString(body, "guest", "name") ?? GetString(body, "guestName") ?? GetString(body, "name");
        var guestPhone = GetNestedString(body, "guest", "phone") ?? GetString(body, "mobileNumber") ?? GetString(body, "phone");
        var guestEmail = GetNestedString(body, "guest", "email") ?? GetString(body, "emailAddress") ?? GetString(body, "email");
        var guestCompany = GetNestedString(body, "guest", "company") ?? GetString(body, "company");

        if (string.IsNullOrWhiteSpace(guestName) || string.IsNullOrWhiteSpace(guestPhone))
        {
            return BadRequest(new { success = false, message = "Guest name and phone number are required." });
        }

        var normalizedDigits = Regex.Replace(guestPhone, @"\D", "");
        if (normalizedDigits.Length >= 10)
        {
            var last10 = normalizedDigits[^10..];
            var existing = await _db.Guests.AsNoTracking()
                .FirstOrDefaultAsync(x => x.GuestPhone.EndsWith(last10), ct);
            if (existing is not null)
            {
                return Conflict(new
                {
                    success = false,
                    message = $"A guest entry with mobile number ending in {last10} already exists.",
                    existingId = existing.Id
                });
            }
        }

        var now = DateTime.UtcNow;
        var eventType = GetNestedString(body, "event", "type") ?? "office_opening";
        var eventName = GetNestedString(body, "event", "name") ?? "Lumos Office Opening";
        var eventDate = GetNestedDateTime(body, "event", "eventDate") ?? GetDateTime(body, "eventDate") ?? now;

        var rating = GetNestedDouble(body, "feedback", "rating") ?? GetDouble(body, "rating") ?? 0;
        var staffRating = GetNestedDouble(body, "feedback", "staffRating") ?? GetDouble(body, "staffRating") ?? 0;
        var feedbackType = GetNestedString(body, "feedback", "feedbackType")
            ?? GetNestedString(body, "feedback", "feedback-type")
            ?? "staff-rating";
        var comments = GetNestedString(body, "feedback", "comments") ?? GetString(body, "comments") ?? string.Empty;
        var liked = GetNestedStringList(body, "feedback", "liked") ?? GetStringList(body, "liked") ?? new List<string>();

        var followUpReq = GetNestedBool(body, "followUp", "required") ?? GetBool(body, "followUpRequired") ?? false;
        var followUpMethod = GetNestedString(body, "followUp", "preferredMethod") ?? GetString(body, "preferredMethod") ?? "Phone";
        var rawRelationship = GetString(body, "relationship") ?? "visitor";
        var relationshipOther = GetString(body, "relationshipOther");
        var resolvedRelationship = rawRelationship == "Other" && !string.IsNullOrWhiteSpace(relationshipOther)
            ? relationshipOther.Trim()
            : rawRelationship;
        var interests = GetStringList(body, "interests") ?? new List<string>();

        var createdByObj = currentUser is not null
            ? new { userId = (string?)currentUser.Id, name = currentUser.Name, email = currentUser.Email, role = currentUser.Role }
            : new { userId = (string?)null, name = "QR / Public Form", email = string.Empty, role = "guest" };

        var id = ObjectId.GenerateNewId().ToString();
        var entity = new PgGuest
        {
            Id = id,
            Relationship = resolvedRelationship,
            GuestName = guestName.Trim(),
            GuestPhone = guestPhone.Trim(),
            GuestEmail = guestEmail?.Trim() ?? string.Empty,
            GuestCompany = guestCompany?.Trim() ?? string.Empty,
            EventDate = eventDate,
            Rating = rating,
            StaffRating = staffRating,
            FollowUpRequired = followUpReq,
            CreatedByUserId = createdByObj.userId,
            CreatedByEmail = createdByObj.email,
            CreatedByRole = createdByObj.role,
            EventJson = JsonSerializer.Serialize(new GuestEventInfo { Type = eventType, Name = eventName, EventDate = eventDate }),
            GuestJson = JsonSerializer.Serialize(new GuestContactInfo
            {
                Name = guestName.Trim(),
                Phone = guestPhone.Trim(),
                Email = guestEmail?.Trim() ?? string.Empty,
                Company = guestCompany?.Trim() ?? string.Empty
            }),
            InterestsJson = JsonSerializer.Serialize(interests),
            FollowUpJson = JsonSerializer.Serialize(new GuestFollowUpInfo { Required = followUpReq, PreferredMethod = followUpMethod }),
            FeedbackJson = JsonSerializer.Serialize(new GuestFeedbackInfo
            {
                Rating = rating,
                StaffRating = staffRating,
                FeedbackType = feedbackType,
                FeedbackTypeHyphen = feedbackType,
                Liked = liked,
                Comments = comments
            }),
            CreatedByJson = JsonSerializer.Serialize(createdByObj),
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Guests.Add(entity);
        _db.GuestAuditLogs.Add(new PgGuestAuditLog
        {
            Id = ObjectId.GenerateNewId().ToString(),
            RecordId = entity.Id,
            CollectionName = "lumos_event",
            Action = "CREATE",
            ChangedByJson = JsonSerializer.Serialize(createdByObj),
            ChangedAt = now,
            ChangesJson = "[]",
            Remarks = $"Created guest entry for {entity.GuestName}",
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);

        var mappedCreated = MapGuest(entity);
        return StatusCode(201, new { success = true, message = "Guest submission recorded.", guest = mappedCreated, data = mappedCreated });
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetAllGuests(
        [FromQuery] string? search,
        [FromQuery] string? relationship,
        [FromQuery] string? interest,
        [FromQuery] string? createdByRole,
        [FromQuery] string? startDate,
        [FromQuery] string? endDate,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 50,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        limit = Math.Clamp(limit, 1, 500);

        var items = await QueryFilteredGuestsAsync(search, relationship, interest, createdByRole, startDate, endDate, ct);
        var total = items.Count;
        var paged = items.Skip((page - 1) * limit).Take(limit).Select(MapGuest).ToList();

        return Ok(new
        {
            success = true,
            count = paged.Count,
            total,
            page,
            totalPages = (int)Math.Ceiling(total / (double)limit),
            guests = paged,
            data = paged
        });
    }

    [HttpGet("stats")]
    [Authorize]
    public async Task<IActionResult> GetGuestStats(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        IQueryable<PgGuest> query = _db.Guests.AsNoTracking();

        var all = await query.OrderByDescending(x => x.CreatedAt).ToListAsync(ct);
        var totalGuests = all.Count;
        var followUpRequired = all.Count(x => x.FollowUpRequired);

        var rated = all.Where(x => x.Rating > 0).Select(x => x.Rating).ToList();
        var averageRating = rated.Count > 0 ? rated.Average().ToString("0.0") : "5.0";

        var recentGuests = all.Take(5).Select(MapGuest).ToList();

        var allInterestStrings = all
            .SelectMany(x => DeserializeList(x.InterestsJson))
            .ToList();
        int CountInterest(Func<string, bool> pred) => allInterestStrings.Count(i => !string.IsNullOrWhiteSpace(i) && pred(i.ToLowerInvariant()));

        var interests = new[]
        {
            new { key = "home-automation", label = "Home Automation", count = CountInterest(s => s.Contains("home automation")) },
            new { key = "lighting-dimming", label = "Lighting & Dimming", count = CountInterest(s => s.Contains("lighting") || s.Contains("dimming")) },
            new { key = "audio-visuals", label = "Audio & Visuals", count = CountInterest(s => s.Contains("audio") || s.Contains("visual") || s.Contains("theater")) },
            new { key = "security", label = "Security", count = CountInterest(s => s.Contains("security")) }
        }.Select(c => new
        {
            c.key,
            c.label,
            c.count,
            percentage = totalGuests > 0 ? (int)Math.Round(c.count * 100.0 / totalGuests) : 0
        }).ToList();

        int CountRel(Func<string, bool> pred) => all.Count(x => !string.IsNullOrWhiteSpace(x.Relationship) && pred(x.Relationship.ToLowerInvariant()));

        var relationships = new[]
        {
            new { key = "existing", label = "Existing Customers", color = "#31747d", count = CountRel(s => s.Contains("existing")) },
            new { key = "potential", label = "Potential Customers", color = "#059669", count = CountRel(s => s.Contains("potential")) },
            new { key = "builders", label = "Builders / Developers", color = "#6366f1", count = CountRel(s => s.Contains("builder") || s.Contains("developer")) },
            new { key = "designers", label = "Interior Designers", color = "#f59e0b", count = CountRel(s => s.Contains("designer") || s.Contains("architect")) }
        };

        return Ok(new
        {
            success = true,
            totalGuests,
            followUpRequired,
            averageRating,
            recentGuests,
            interests,
            relationships
        });
    }

    [HttpGet("export")]
    [Authorize]
    public async Task<IActionResult> LegacyExport(
        [FromQuery] string? search,
        [FromQuery] string? relationship,
        [FromQuery] string? interest,
        [FromQuery] string? createdByRole,
        [FromQuery] string? startDate,
        [FromQuery] string? endDate,
        CancellationToken ct)
    {
        var items = await QueryFilteredGuestsAsync(search, relationship, interest, createdByRole, startDate, endDate, ct);
        var records = items.Select(ToExportEntity).ToList();
        var cols = _exportService.ResolveColumns(null);
        var bytes = _exportService.GenerateExcel(records, cols, "Lumos Event Guest Export", "DD/MM/YYYY", true, true, "All Records");
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Lumos_Event_Guests.xlsx");
    }

    [HttpGet("export/filter-options")]
    [Authorize]
    public async Task<IActionResult> GetExportFilterOptions(CancellationToken ct)
    {
        var all = await _db.Guests.AsNoTracking().ToListAsync(ct);
        return Ok(new
        {
            success = true,
            data = new
            {
                relationships = all.Select(x => x.Relationship).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct().OrderBy(x => x).ToList(),
                interests = all.SelectMany(x => DeserializeList(x.InterestsJson)).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct().OrderBy(x => x).ToList(),
                createdByRoles = all.Select(x => x.CreatedByRole).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct().OrderBy(x => x).ToList()
            }
        });
    }

    [HttpPost("export/count")]
    [Authorize]
    public async Task<IActionResult> GetExportCount([FromBody] JsonElement body, CancellationToken ct)
    {
        var items = await QueryExportFromBodyAsync(body, ct);
        return Ok(new { success = true, count = items.Count });
    }

    [HttpPost("export/generate")]
    [Authorize]
    public async Task<IActionResult> GenerateExport([FromBody] JsonElement body, CancellationToken ct)
    {
        var format = (GetString(body, "format") ?? "excel").Trim().ToLowerInvariant();
        var reportName = GetString(body, "reportName") ?? "Lumos Event Guest Report";
        var dateFormat = GetString(body, "dateFormat") ?? "DD/MM/YYYY";
        var includeHeaders = GetBool(body, "includeHeaders") ?? true;
        var includeGeneratedDate = GetBool(body, "includeGeneratedDate") ?? true;
        var dateRangeLabel = GetString(body, "dateRangeLabel") ?? "All Dates";
        var columns = _exportService.ResolveColumns(GetStringList(body, "columns"));

        var items = await QueryExportFromBodyAsync(body, ct);
        var records = items.Select(ToExportEntity).ToList();

        if (format == "pdf")
        {
            var pdfBytes = _exportService.GeneratePdf(records, columns, reportName, dateFormat, includeHeaders, includeGeneratedDate, dateRangeLabel);
            return File(pdfBytes, "application/pdf", $"{SanitizeFileName(reportName)}.pdf");
        }

        var xlsxBytes = _exportService.GenerateExcel(records, columns, reportName, dateFormat, includeHeaders, includeGeneratedDate, dateRangeLabel);
        return File(xlsxBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"{SanitizeFileName(reportName)}.xlsx");
    }

    [HttpGet("{id}")]
    [Authorize]
    public async Task<IActionResult> GetGuestById(string id, CancellationToken ct)
    {
        var guest = await _db.Guests.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (guest is null)
            return NotFound(new { success = false, message = "Guest not found." });

        var totalChanges = await _db.GuestAuditLogs.LongCountAsync(x => x.RecordId == id, ct);
        var totalActivities = await _db.GuestActivities.LongCountAsync(x => x.GuestId == id, ct);
        var mapped = MapGuest(guest);

        return Ok(new
        {
            success = true,
            guest = mapped,
            data = mapped,
            stats = new { totalChanges, totalActivities }
        });
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> UpdateGuest(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var entity = await _db.Guests.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Guest not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var guestObj = JsonSerializer.Deserialize<GuestContactInfo>(entity.GuestJson, JsonOpts) ?? new GuestContactInfo();
        var followUpObj = JsonSerializer.Deserialize<GuestFollowUpInfo>(entity.FollowUpJson, JsonOpts) ?? new GuestFollowUpInfo();
        var feedbackObj = JsonSerializer.Deserialize<GuestFeedbackInfo>(entity.FeedbackJson, JsonOpts) ?? new GuestFeedbackInfo();

        var gName = GetNestedString(body, "guest", "name") ?? GetString(body, "guestName") ?? GetString(body, "name");
        if (gName is not null) { entity.GuestName = gName.Trim(); guestObj.Name = gName.Trim(); }
        var gPhone = GetNestedString(body, "guest", "phone") ?? GetString(body, "mobileNumber") ?? GetString(body, "phone");
        if (gPhone is not null) { entity.GuestPhone = gPhone.Trim(); guestObj.Phone = gPhone.Trim(); }
        var gEmail = GetNestedString(body, "guest", "email") ?? GetString(body, "emailAddress") ?? GetString(body, "email");
        if (gEmail is not null) { entity.GuestEmail = gEmail.Trim(); guestObj.Email = gEmail.Trim(); }
        var gCompany = GetNestedString(body, "guest", "company") ?? GetString(body, "company");
        if (gCompany is not null) { entity.GuestCompany = gCompany.Trim(); guestObj.Company = gCompany.Trim(); }

        var rel = GetString(body, "relationship");
        if (rel is not null) entity.Relationship = rel;

        var interests = GetStringList(body, "interests");
        if (interests is not null) entity.InterestsJson = JsonSerializer.Serialize(interests);

        var followUpReq = GetNestedBool(body, "followUp", "required") ?? GetBool(body, "followUpRequired");
        if (followUpReq.HasValue) { entity.FollowUpRequired = followUpReq.Value; followUpObj.Required = followUpReq.Value; }

        var followUpMethod = GetNestedString(body, "followUp", "preferredMethod") ?? GetString(body, "preferredMethod");
        if (followUpMethod is not null) followUpObj.PreferredMethod = followUpMethod;

        var rating = GetNestedDouble(body, "feedback", "rating") ?? GetDouble(body, "rating");
        if (rating.HasValue) { entity.Rating = rating.Value; feedbackObj.Rating = rating.Value; }

        var staffRating = GetNestedDouble(body, "feedback", "staffRating") ?? GetDouble(body, "staffRating");
        if (staffRating.HasValue) { entity.StaffRating = staffRating.Value; feedbackObj.StaffRating = staffRating.Value; }

        var comments = GetNestedString(body, "feedback", "comments") ?? GetString(body, "comments");
        if (comments is not null) feedbackObj.Comments = comments;

        var liked = GetNestedStringList(body, "feedback", "liked") ?? GetStringList(body, "liked");
        if (liked is not null) feedbackObj.Liked = liked;

        entity.GuestJson = JsonSerializer.Serialize(guestObj);
        entity.FollowUpJson = JsonSerializer.Serialize(followUpObj);
        entity.FeedbackJson = JsonSerializer.Serialize(feedbackObj);
        entity.UpdatedAt = now;
        entity.UpdatedByJson = JsonSerializer.Serialize(new
        {
            userId = user.Id,
            name = user.Name,
            email = user.Email,
            role = user.Role
        });

        _db.GuestAuditLogs.Add(new PgGuestAuditLog
        {
            Id = ObjectId.GenerateNewId().ToString(),
            RecordId = id,
            CollectionName = "lumos_event",
            Action = "UPDATE",
            ChangedByJson = entity.UpdatedByJson,
            ChangedAt = now,
            ChangesJson = "[]",
            Remarks = $"Updated guest entry for {entity.GuestName}",
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);

        var mapped = MapGuest(entity);
        return Ok(new { success = true, message = "Guest updated successfully.", guest = mapped, data = mapped, changesCount = 1 });
    }

    [HttpPut("{id}/staff-rating")]
    [Authorize]
    public async Task<IActionResult> UpdateStaffRating(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var staffRating = GetDouble(body, "staffRating") ?? GetNestedDouble(body, "feedback", "staffRating");
        if (!staffRating.HasValue || staffRating < 0 || staffRating > 5)
            return BadRequest(new { success = false, message = "Valid staffRating (0-5) is required." });

        var entity = await _db.Guests.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Guest not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var feedbackObj = JsonSerializer.Deserialize<GuestFeedbackInfo>(entity.FeedbackJson, JsonOpts) ?? new GuestFeedbackInfo();
        feedbackObj.StaffRating = staffRating.Value;

        entity.StaffRating = staffRating.Value;
        entity.FeedbackJson = JsonSerializer.Serialize(feedbackObj);
        entity.UpdatedAt = now;
        entity.UpdatedByJson = JsonSerializer.Serialize(new { userId = user.Id, name = user.Name, email = user.Email, role = user.Role });

        _db.GuestAuditLogs.Add(new PgGuestAuditLog
        {
            Id = ObjectId.GenerateNewId().ToString(),
            RecordId = id,
            CollectionName = "lumos_event",
            Action = "UPDATE",
            ChangedByJson = entity.UpdatedByJson,
            ChangedAt = now,
            ChangesJson = "[]",
            Remarks = $"Updated staff rating to {staffRating.Value} for {entity.GuestName}",
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Staff rating updated.", data = MapGuest(entity) });
    }

    [HttpDelete("batch")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> DeleteMultipleGuests([FromBody] JsonElement body, CancellationToken ct)
    {
        var ids = (GetStringList(body, "ids") ?? new List<string>()).Where(x => !string.IsNullOrWhiteSpace(x)).ToList();
        if (ids.Count == 0)
            return BadRequest(new { success = false, message = "Valid guest IDs array is required." });

        var deleted = await _db.Guests.Where(x => ids.Contains(x.Id)).ExecuteDeleteAsync(ct);
        return Ok(new { success = true, message = $"{deleted} guest record(s) deleted.", deletedCount = deleted });
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> DeleteGuest(string id, CancellationToken ct)
    {
        var existing = await _db.Guests.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (existing is null)
            return NotFound(new { success = false, message = "Guest not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        _db.Guests.Remove(existing);
        _db.GuestAuditLogs.Add(new PgGuestAuditLog
        {
            Id = ObjectId.GenerateNewId().ToString(),
            RecordId = id,
            CollectionName = "lumos_event",
            Action = "DELETE",
            ChangedByJson = JsonSerializer.Serialize(new { userId = user.Id, name = user.Name, email = user.Email, role = user.Role }),
            ChangedAt = now,
            ChangesJson = "[]",
            Remarks = $"Deleted guest entry for {existing.GuestName}",
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Guest deleted successfully." });
    }

    [HttpGet("{id}/audit-logs")]
    [Authorize]
    public async Task<IActionResult> GetGuestAuditLogs(string id, CancellationToken ct)
    {
        var logs = await _db.GuestAuditLogs.AsNoTracking()
            .Where(x => x.RecordId == id)
            .OrderByDescending(x => x.ChangedAt)
            .ToListAsync(ct);

        var mapped = logs.Select(l => new
        {
            _id = l.Id,
            id = l.Id,
            recordId = l.RecordId,
            collectionName = l.CollectionName,
            action = l.Action,
            changedBy = DeserializeObj(l.ChangedByJson),
            changedAt = l.ChangedAt,
            changes = DeserializeObj(l.ChangesJson),
            remarks = l.Remarks,
            createdAt = l.CreatedAt,
            updatedAt = l.UpdatedAt
        }).ToList();

        return Ok(new { success = true, count = mapped.Count, total = mapped.Count, logs = mapped, data = mapped });
    }

    [HttpGet("{id}/activities")]
    [Authorize]
    public async Task<IActionResult> GetGuestActivities(string id, CancellationToken ct)
    {
        var items = await _db.GuestActivities.AsNoTracking()
            .Where(x => x.GuestId == id)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(ct);

        var mapped = items.Select(MapGuestActivity).ToList();
        return Ok(new { success = true, count = mapped.Count, activities = mapped, data = mapped });
    }

    [HttpPost("{id}/activities")]
    [Authorize]
    public async Task<IActionResult> CreateGuestActivity(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var description = GetString(body, "description") ?? GetString(body, "notes");
        var title = GetString(body, "title") ?? GetString(body, "activityType") ?? "Activity";
        if (string.IsNullOrWhiteSpace(description) && string.IsNullOrWhiteSpace(title))
            return BadRequest(new { success = false, message = "Activity title or description is required." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var entity = new PgGuestActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            GuestId = id,
            ActivityType = GetString(body, "activityType") ?? "Other",
            Title = title.Trim(),
            Description = description?.Trim() ?? string.Empty,
            ActivityDate = GetDateTime(body, "activityDate") ?? now,
            CreatedByJson = JsonSerializer.Serialize(new { userId = user.Id, name = user.Name, email = user.Email, role = user.Role }),
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.GuestActivities.Add(entity);
        await _db.SaveChangesAsync(ct);

        var mapped = MapGuestActivity(entity);
        return StatusCode(201, new { success = true, activity = mapped, data = mapped });
    }

    private async Task<List<PgGuest>> QueryFilteredGuestsAsync(
        string? search, string? relationship, string? interest, string? createdByRole, string? startDate, string? endDate, CancellationToken ct)
    {
        IQueryable<PgGuest> q = _db.Guests.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            q = q.Where(x =>
                x.GuestName.ToLower().Contains(s) ||
                x.GuestPhone.ToLower().Contains(s) ||
                (x.GuestEmail != null && x.GuestEmail.ToLower().Contains(s)) ||
                (x.GuestCompany != null && x.GuestCompany.ToLower().Contains(s)));
        }

        if (!string.IsNullOrWhiteSpace(relationship) && relationship != "all")
            q = q.Where(x => x.Relationship == relationship);

        if (!string.IsNullOrWhiteSpace(createdByRole) && createdByRole != "all")
            q = q.Where(x => x.CreatedByRole == createdByRole);

        if (DateTime.TryParse(startDate, out var startDt))
            q = q.Where(x => x.CreatedAt >= DateTime.SpecifyKind(startDt.Date, DateTimeKind.Utc));

        if (DateTime.TryParse(endDate, out var endDt))
            q = q.Where(x => x.CreatedAt <= DateTime.SpecifyKind(endDt.Date.AddDays(1).AddTicks(-1), DateTimeKind.Utc));

        var list = await q.OrderByDescending(x => x.CreatedAt).ToListAsync(ct);

        if (!string.IsNullOrWhiteSpace(interest) && interest != "all")
            list = list.Where(x => DeserializeList(x.InterestsJson).Contains(interest)).ToList();

        return list;
    }

    private Task<List<PgGuest>> QueryExportFromBodyAsync(JsonElement body, CancellationToken ct)
    {
        if (body.ValueKind != JsonValueKind.Object)
            return QueryFilteredGuestsAsync(null, null, null, null, null, null, ct);

        var f = body.TryGetProperty("filters", out var filtersProp) && filtersProp.ValueKind == JsonValueKind.Object
            ? filtersProp
            : body;

        return QueryFilteredGuestsAsync(
            GetString(f, "search"),
            GetString(f, "relationship"),
            GetString(f, "interest"),
            GetString(f, "createdByRole"),
            GetString(f, "startDate"),
            GetString(f, "endDate"),
            ct);
    }

    private static GuestEntity ToExportEntity(PgGuest g) => new()
    {
        Id = g.Id,
        Event = JsonSerializer.Deserialize<GuestEventInfo>(g.EventJson, JsonOpts) ?? new GuestEventInfo(),
        Guest = JsonSerializer.Deserialize<GuestContactInfo>(g.GuestJson, JsonOpts) ?? new GuestContactInfo(),
        Relationship = g.Relationship,
        Interests = DeserializeList(g.InterestsJson),
        FollowUp = JsonSerializer.Deserialize<GuestFollowUpInfo>(g.FollowUpJson, JsonOpts) ?? new GuestFollowUpInfo(),
        Feedback = JsonSerializer.Deserialize<GuestFeedbackInfo>(g.FeedbackJson, JsonOpts) ?? new GuestFeedbackInfo(),
        CreatedBy = DeserializeUserRef(g.CreatedByJson) ?? new UserRefInfo(),
        UpdatedBy = string.IsNullOrWhiteSpace(g.UpdatedByJson) ? null : DeserializeUserRef(g.UpdatedByJson),
        CreatedAt = g.CreatedAt,
        UpdatedAt = g.UpdatedAt
    };

    private static object MapGuest(PgGuest g) => new
    {
        _id = g.Id,
        id = g.Id,
        @event = JsonSerializer.Deserialize<GuestEventInfo>(g.EventJson, JsonOpts),
        guest = JsonSerializer.Deserialize<GuestContactInfo>(g.GuestJson, JsonOpts),
        relationship = g.Relationship,
        interests = DeserializeList(g.InterestsJson),
        followUp = JsonSerializer.Deserialize<GuestFollowUpInfo>(g.FollowUpJson, JsonOpts),
        feedback = JsonSerializer.Deserialize<GuestFeedbackInfo>(g.FeedbackJson, JsonOpts),
        createdBy = DeserializeObj(g.CreatedByJson),
        updatedBy = string.IsNullOrWhiteSpace(g.UpdatedByJson) ? null : DeserializeObj(g.UpdatedByJson),
        createdAt = g.CreatedAt,
        updatedAt = g.UpdatedAt
    };

    private static object MapGuestActivity(PgGuestActivity a) => new
    {
        _id = a.Id,
        id = a.Id,
        guestId = a.GuestId,
        activityType = a.ActivityType,
        title = a.Title,
        description = a.Description,
        activityDate = a.ActivityDate,
        createdBy = DeserializeObj(a.CreatedByJson),
        createdAt = a.CreatedAt,
        updatedAt = a.UpdatedAt
    };

    private static UserRefInfo? DeserializeUserRef(string json)
    {
        try
        {
            using var doc = JsonDocument.Parse(json);
            var r = doc.RootElement;
            return new UserRefInfo
            {
                UserId = r.TryGetProperty("userId", out var u) && u.ValueKind == JsonValueKind.String ? BsonValue.Create(u.GetString()) : BsonNull.Value,
                Name = r.TryGetProperty("name", out var n) ? n.GetString() : null,
                Email = r.TryGetProperty("email", out var e) ? e.GetString() : null,
                Role = r.TryGetProperty("role", out var rl) ? rl.GetString() : null
            };
        }
        catch { return null; }
    }

    private static object? DeserializeObj(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        return JsonSerializer.Deserialize<JsonElement>(json);
    }

    private static List<string> DeserializeList(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<string>();
        try { return JsonSerializer.Deserialize<List<string>>(json) ?? new List<string>(); }
        catch { return new List<string>(); }
    }

    private static string SanitizeFileName(string name)
        => Regex.Replace(name, @"[^a-zA-Z0-9_\-\.]", "_");

    private static string? GetString(JsonElement el, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(prop, out var p) && p.ValueKind == JsonValueKind.String
            ? p.GetString() : null;

    private static string? GetNestedString(JsonElement el, string parent, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(parent, out var p) ? GetString(p, prop) : null;

    private static bool? GetBool(JsonElement el, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(prop, out var p) && (p.ValueKind == JsonValueKind.True || p.ValueKind == JsonValueKind.False)
            ? p.GetBoolean() : null;

    private static bool? GetNestedBool(JsonElement el, string parent, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(parent, out var p) ? GetBool(p, prop) : null;

    private static double? GetDouble(JsonElement el, string prop)
    {
        if (el.ValueKind != JsonValueKind.Object || !el.TryGetProperty(prop, out var p)) return null;
        if (p.ValueKind == JsonValueKind.Number && p.TryGetDouble(out var d)) return d;
        if (p.ValueKind == JsonValueKind.String && double.TryParse(p.GetString(), out var ds)) return ds;
        return null;
    }

    private static double? GetNestedDouble(JsonElement el, string parent, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(parent, out var p) ? GetDouble(p, prop) : null;

    private static DateTime? GetDateTime(JsonElement el, string prop)
    {
        var s = GetString(el, prop);
        return DateTime.TryParse(s, out var dt) ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : null;
    }

    private static DateTime? GetNestedDateTime(JsonElement el, string parent, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(parent, out var p) ? GetDateTime(p, prop) : null;

    private static List<string>? GetStringList(JsonElement el, string prop)
    {
        if (el.ValueKind != JsonValueKind.Object || !el.TryGetProperty(prop, out var p) || p.ValueKind != JsonValueKind.Array)
            return null;
        return p.EnumerateArray().Where(x => x.ValueKind == JsonValueKind.String).Select(x => x.GetString()!).ToList();
    }

    private static List<string>? GetNestedStringList(JsonElement el, string parent, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(parent, out var p) ? GetStringList(p, prop) : null;
}
