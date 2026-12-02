using System.Text.Json;
using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.API.Controllers;

[ApiController]
[Route("api/appointments")]
public class AppointmentsController : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };
    private readonly AppDbContext _db;

    public AppointmentsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("next-sr-no")]
    [Authorize]
    public async Task<IActionResult> GetNextSrNo(CancellationToken ct)
    {
        var count = await _db.Appointments.LongCountAsync(ct);
        return Ok(new { success = true, srNo = $"APT-{(count + 1):D4}" });
    }

    [HttpGet("reference-users")]
    [HttpGet("references/users")]
    [Authorize]
    public async Task<IActionResult> GetReferenceUsers(CancellationToken ct)
    {
        var users = await _db.Users.AsNoTracking()
            .OrderBy(x => x.Name)
            .ToListAsync(ct);

        var mapped = users.Select(u => new
        {
            _id = u.Id,
            id = u.Id,
            name = u.Name,
            email = u.Email,
            role = u.Role,
            department = u.Department
        }).ToList();

        return Ok(new
        {
            success = true,
            users = mapped,
            data = mapped
        });
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> CreateAppointment([FromBody] JsonElement body, CancellationToken ct)
    {
        var clientName = GetString(body, "clientName");
        var location = GetString(body, "location");
        var contact = GetString(body, "contact");
        var requirements = GetString(body, "requirements");
        var appointmentDateStr = GetString(body, "appointmentDate");
        var appointmentTime = GetString(body, "appointmentTime");

        if (string.IsNullOrWhiteSpace(clientName) || string.IsNullOrWhiteSpace(location) ||
            string.IsNullOrWhiteSpace(contact) || string.IsNullOrWhiteSpace(requirements) ||
            string.IsNullOrWhiteSpace(appointmentDateStr) || string.IsNullOrWhiteSpace(appointmentTime))
        {
            return BadRequest(new { success = false, message = "All required appointment fields must be provided." });
        }

        if (!DateTime.TryParse(appointmentDateStr, out var apptDate))
            return BadRequest(new { success = false, message = "Invalid appointmentDate format." });

        await using var tx = await _db.Database.BeginTransactionAsync(ct);
        var nextSeq = await _db.Database.SqlQueryRaw<long>("SELECT nextval('seq_appointments_sr_no') AS \"Value\"").FirstAsync(ct);
        var srNo = $"APT-{nextSeq:D4}";

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;
        var createdByObj = new PgUserRef
        {
            UserId = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role
        };

        var entity = new PgAppointment
        {
            Id = ObjectId.GenerateNewId().ToString(),
            SrNo = srNo,
            ClientName = clientName.Trim(),
            Location = location.Trim(),
            Contact = contact.Trim(),
            Reference = GetString(body, "reference") ?? "Walk-in Client",
            ReferenceName = GetString(body, "referenceName") ?? string.Empty,
            InternalReference = GetString(body, "internalReference") ?? string.Empty,
            Requirements = requirements.Trim(),
            AppointmentDate = DateTime.SpecifyKind(apptDate, DateTimeKind.Utc),
            AppointmentTime = appointmentTime.Trim(),
            Remark = GetString(body, "remark") ?? string.Empty,
            Status = GetString(body, "status") ?? "Scheduled",
            CreatedByUserId = user.Id,
            CreatedByJson = JsonSerializer.Serialize(createdByObj),
            LogActivityJson = "[]",
            FollowUpsJson = "[]",
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Appointments.Add(entity);
        _db.AppointmentAuditLogs.Add(new PgAppointmentAuditLog
        {
            Id = ObjectId.GenerateNewId().ToString(),
            RecordId = entity.Id,
            CollectionName = "lumos_appointments",
            Action = "CREATE",
            ChangedByJson = entity.CreatedByJson,
            ChangedAt = now,
            ChangesJson = "[]",
            Remarks = $"Appointment {entity.SrNo} created for {entity.ClientName}",
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return StatusCode(201, new { success = true, message = "Appointment created successfully.", data = MapAppointment(entity) });
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetAllAppointments(
        [FromQuery] string? search,
        [FromQuery] string? status,
        [FromQuery] string? reference,
        [FromQuery] string? startDate,
        [FromQuery] string? endDate,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 50,
        CancellationToken ct = default)
    {
        page = Math.Max(1, page);
        limit = Math.Clamp(limit, 1, 500);

        IQueryable<PgAppointment> q = _db.Appointments.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            q = q.Where(x =>
                x.SrNo.ToLower().Contains(s) ||
                x.ClientName.ToLower().Contains(s) ||
                x.Contact.ToLower().Contains(s) ||
                x.Location.ToLower().Contains(s));
        }

        if (!string.IsNullOrWhiteSpace(status) && status != "all")
            q = q.Where(x => x.Status == status);

        if (!string.IsNullOrWhiteSpace(reference) && reference != "all")
            q = q.Where(x => x.Reference == reference);

        if (DateTime.TryParse(startDate, out var sDt))
            q = q.Where(x => x.AppointmentDate >= DateTime.SpecifyKind(sDt.Date, DateTimeKind.Utc));

        if (DateTime.TryParse(endDate, out var eDt))
            q = q.Where(x => x.AppointmentDate <= DateTime.SpecifyKind(eDt.Date.AddDays(1).AddTicks(-1), DateTimeKind.Utc));

        var total = await q.LongCountAsync(ct);
        var items = await q
            .OrderByDescending(x => x.CreatedAt)
            .Skip((page - 1) * limit)
            .Take(limit)
            .ToListAsync(ct);

        var mapped = items.Select(MapAppointment).ToList();
        return Ok(new
        {
            success = true,
            count = mapped.Count,
            total,
            page,
            totalPages = (int)Math.Ceiling(total / (double)limit),
            appointments = mapped,
            data = mapped
        });
    }

    [HttpGet("stats")]
    [Authorize]
    public async Task<IActionResult> GetAppointmentStats(CancellationToken ct)
    {
        var all = await _db.Appointments.AsNoTracking()
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(ct);

        var now = DateTime.UtcNow;
        var todayUtc = now.Date;
        var tomorrowUtc = todayUtc.AddDays(1);

        var totalAppointments = all.Count;
        var scheduledCount = all.Count(x => string.Equals(x.Status, "Scheduled", StringComparison.OrdinalIgnoreCase));
        var pendingCount = all.Count(x => string.Equals(x.Status, "Pending", StringComparison.OrdinalIgnoreCase));
        var completedCount = all.Count(x => string.Equals(x.Status, "Completed", StringComparison.OrdinalIgnoreCase));
        var cancelledCount = all.Count(x => string.Equals(x.Status, "Cancelled", StringComparison.OrdinalIgnoreCase));
        var rescheduledCount = all.Count(x => string.Equals(x.Status, "Rescheduled", StringComparison.OrdinalIgnoreCase));
        var todayCount = all.Count(x => x.AppointmentDate >= todayUtc && x.AppointmentDate < tomorrowUtc);
        var upcomingCount = all.Count(x => x.AppointmentDate >= todayUtc && !string.Equals(x.Status, "Completed", StringComparison.OrdinalIgnoreCase) && !string.Equals(x.Status, "Cancelled", StringComparison.OrdinalIgnoreCase));

        var references = all
            .GroupBy(x => x.Reference == "Direct Client" ? "Walk-in Client" : (string.IsNullOrWhiteSpace(x.Reference) ? "Walk-in Client" : x.Reference))
            .Select(g => new { key = g.Key, label = g.Key, count = g.Count() })
            .OrderByDescending(x => x.count)
            .ToList();

        var statusBreakdown = all
            .GroupBy(x => string.IsNullOrWhiteSpace(x.Status) ? "Scheduled" : x.Status)
            .Select(g => new { status = g.Key, count = g.Count() })
            .ToList();

        return Ok(new
        {
            success = true,
            totalAppointments,
            scheduledCount,
            pendingCount,
            completedCount,
            cancelledCount,
            rescheduledCount,
            todayCount,
            upcomingCount,
            recentAppointments = all.Take(5).Select(MapAppointment).ToList(),
            references,
            statusBreakdown
        });
    }

    [HttpGet("upcoming-reminders")]
    [Authorize]
    public async Task<IActionResult> GetUpcomingReminders(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var appointments = await _db.Appointments.AsNoTracking()
            .Where(x => x.FollowUpsJson != "[]")
            .ToListAsync(ct);

        var nowUtc = DateTime.UtcNow;
        var istNow = nowUtc.AddMinutes(330);
        var todayIst = istNow.Date;
        var tomorrowIst = todayIst.AddDays(1);

        var reminders = new List<(bool IsOverdue, DateTime DueUtc, object Payload)>();

        static bool MatchesUser(PgUserRef? u, CurrentUserContext current) =>
            u is not null && (
                (!string.IsNullOrWhiteSpace(u.UserId) && u.UserId == current.Id) ||
                (!string.IsNullOrWhiteSpace(u.Email) && string.Equals(u.Email, current.Email, StringComparison.OrdinalIgnoreCase)) ||
                (!string.IsNullOrWhiteSpace(u.Name) && string.Equals(u.Name, current.Name, StringComparison.OrdinalIgnoreCase)));

        foreach (var appt in appointments)
        {
            var followUps = DeserializeFollowUps(appt.FollowUpsJson);
            if (followUps.Count == 0) continue;

            var createdBy = DeserializeUserRef(appt.CreatedByJson);
            var isApptOwner =
                user.IsAdmin ||
                MatchesUser(createdBy, user) ||
                string.Equals(appt.InternalReference, user.Name, StringComparison.OrdinalIgnoreCase);

            foreach (var flw in followUps)
            {
                if (!isApptOwner &&
                    !MatchesUser(flw.CreatedBy, user) &&
                    !MatchesUser(flw.AppointmentOwner, user) &&
                    !MatchesUser(flw.AssignedTo, user))
                {
                    continue;
                }

                if (flw.Status == "Completed" || flw.Status == "Cancelled") continue;

                var fDateIst = flw.FollowUpDate.AddMinutes(330).Date;
                var hh = 23;
                var mm = 59;
                var parts = (flw.FollowUpTime ?? "23:59").Split(':');
                if (parts.Length >= 2)
                {
                    int.TryParse(parts[0], out hh);
                    int.TryParse(parts[1], out mm);
                }

                var dueUtc = new DateTime(fDateIst.Year, fDateIst.Month, fDateIst.Day, hh, mm, 0, DateTimeKind.Utc).AddMinutes(-330);
                var isOverdue = flw.Status == "Overdue" || dueUtc < nowUtc;

                var dateLabel = fDateIst == todayIst ? "Today" : fDateIst == tomorrowIst ? "Tomorrow" : fDateIst.ToString("dd MMM yyyy");
                reminders.Add((isOverdue, dueUtc, new
                {
                    appointmentId = appt.Id,
                    srNo = appt.SrNo,
                    clientName = appt.ClientName,
                    followUpId = flw.FollowUpId,
                    followUpDate = flw.FollowUpDate,
                    followUpTime = flw.FollowUpTime,
                    dateLabel,
                    notes = flw.Notes,
                    status = isOverdue ? "Overdue" : flw.Status,
                    isOverdue
                }));
            }
        }

        var ordered = reminders
            .OrderByDescending(x => x.IsOverdue)
            .ThenBy(x => x.DueUtc)
            .ToList();

        return Ok(new
        {
            success = true,
            totalPendingCount = ordered.Count,
            totalCount = ordered.Count,
            reminders = ordered.Take(3).Select(x => x.Payload).ToList()
        });
    }

    [HttpGet("{id}")]
    [Authorize]
    public async Task<IActionResult> GetAppointmentById(string id, CancellationToken ct)
    {
        var appt = await _db.Appointments.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (appt is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var totalChanges = await _db.AppointmentAuditLogs.LongCountAsync(x => x.RecordId == id, ct);
        var recentAuditRaw = await _db.AppointmentAuditLogs
            .AsNoTracking()
            .Where(x => x.RecordId == id)
            .OrderByDescending(x => x.ChangedAt)
            .Take(5)
            .ToListAsync(ct);
        var recentAuditLogs = recentAuditRaw.Select(MapAuditLog).ToList();

        var logs = DeserializeLogs(appt.LogActivityJson);
        var mapped = MapAppointment(appt);

        return Ok(new
        {
            success = true,
            appointment = mapped,
            data = mapped,
            recentAuditLogs,
            stats = new { totalChanges, totalActivities = logs.Count }
        });
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<IActionResult> UpdateAppointment(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var entity = await _db.Appointments.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;
        var changes = new List<object>();

        void Track(string field, string label, string? oldVal, string? newVal, Action<string> apply)
        {
            if (newVal is null || newVal == oldVal) return;
            apply(newVal);
            changes.Add(new { field, fieldLabel = label, oldValue = oldVal ?? string.Empty, newValue = newVal });
        }

        Track("clientName", "Client Name", entity.ClientName, GetString(body, "clientName"), v => entity.ClientName = v);
        Track("location", "Location", entity.Location, GetString(body, "location"), v => entity.Location = v);
        Track("contact", "Contact", entity.Contact, GetString(body, "contact"), v => entity.Contact = v);
        Track("reference", "Reference", entity.Reference, GetString(body, "reference"), v => entity.Reference = v);
        Track("referenceName", "Reference Name", entity.ReferenceName, GetString(body, "referenceName"), v => entity.ReferenceName = v);
        Track("internalReference", "Internal Reference", entity.InternalReference, GetString(body, "internalReference"), v => entity.InternalReference = v);
        Track("requirements", "Requirements", entity.Requirements, GetString(body, "requirements"), v => entity.Requirements = v);
        Track("appointmentTime", "Appointment Time", entity.AppointmentTime, GetString(body, "appointmentTime"), v => entity.AppointmentTime = v);
        Track("remark", "Remark", entity.Remark, GetString(body, "remark"), v => entity.Remark = v);
        Track("status", "Status", entity.Status, GetString(body, "status"), v => entity.Status = v);

        var apptDateStr = GetString(body, "appointmentDate");
        if (!string.IsNullOrWhiteSpace(apptDateStr) && DateTime.TryParse(apptDateStr, out var newDate))
        {
            var utcDate = DateTime.SpecifyKind(newDate, DateTimeKind.Utc);
            if (utcDate != entity.AppointmentDate)
            {
                changes.Add(new
                {
                    field = "appointmentDate",
                    fieldLabel = "Appointment Date",
                    oldValue = entity.AppointmentDate.ToString("yyyy-MM-dd"),
                    newValue = utcDate.ToString("yyyy-MM-dd")
                });
                entity.AppointmentDate = utcDate;
            }
        }

        entity.UpdatedAt = now;
        entity.UpdatedByJson = JsonSerializer.Serialize(new PgUserRef
        {
            UserId = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role
        });

        _db.AppointmentAuditLogs.Add(new PgAppointmentAuditLog
        {
            Id = ObjectId.GenerateNewId().ToString(),
            RecordId = id,
            CollectionName = "lumos_appointments",
            Action = "UPDATE",
            ChangedByJson = entity.UpdatedByJson,
            ChangedAt = now,
            ChangesJson = JsonSerializer.Serialize(changes),
            Remarks = "Updated via Appointment Profile",
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);

        var mapped = MapAppointment(entity);
        return Ok(new { success = true, message = "Appointment updated successfully.", appointment = mapped, data = mapped });
    }

    [HttpDelete("batch")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> DeleteMultipleAppointments([FromBody] JsonElement body, CancellationToken ct)
    {
        if (body.ValueKind != JsonValueKind.Object || !body.TryGetProperty("ids", out var idsProp) || idsProp.ValueKind != JsonValueKind.Array)
            return BadRequest(new { success = false, message = "Valid appointment IDs array is required." });

        var validIds = idsProp.EnumerateArray()
            .Where(x => x.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(x.GetString()))
            .Select(x => x.GetString()!)
            .ToList();

        if (validIds.Count == 0)
            return BadRequest(new { success = false, message = "Valid appointment IDs array is required." });

        var deleted = await _db.Appointments.Where(x => validIds.Contains(x.Id)).ExecuteDeleteAsync(ct);
        return Ok(new { success = true, message = $"{deleted} appointment(s) deleted.", deletedCount = deleted });
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> DeleteAppointment(string id, CancellationToken ct)
    {
        var deleted = await _db.Appointments.Where(x => x.Id == id).ExecuteDeleteAsync(ct);
        if (deleted == 0)
            return NotFound(new { success = false, message = "Appointment not found." });

        return Ok(new { success = true, message = "Appointment deleted successfully." });
    }

    [HttpGet("{id}/logactivity")]
    [Authorize]
    public async Task<IActionResult> GetLogActivities(string id, CancellationToken ct)
    {
        var appt = await _db.Appointments.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (appt is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var activities = DeserializeLogs(appt.LogActivityJson);
        return Ok(new { success = true, count = activities.Count, activities, data = activities });
    }

    [HttpPost("{id}/logactivity")]
    [HttpPost("{id}/log-activity")]
    [Authorize]
    public async Task<IActionResult> AddLogActivity(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var entity = await _db.Appointments.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var item = new PgLogActivityItem
        {
            Id = ObjectId.GenerateNewId().ToString(),
            ActivityType = GetString(body, "activityType") ?? "Other",
            TitleSummary = GetString(body, "titleSummary") ?? "Activity Logged",
            ActivityDateTime = DateTime.TryParse(GetString(body, "activityDateTime"), out var dt)
                ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : now,
            DetailedNotes = GetString(body, "detailedNotes") ?? string.Empty,
            CreatedByLog = new PgUserRef
            {
                UserId = user.Id,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role
            },
            CreatedAt = now
        };

        var logs = DeserializeLogs(entity.LogActivityJson);
        logs.Add(item);
        entity.LogActivityJson = JsonSerializer.Serialize(logs);
        entity.UpdatedAt = now;

        _db.AppointmentAuditLogs.Add(new PgAppointmentAuditLog
        {
            Id = ObjectId.GenerateNewId().ToString(),
            RecordId = entity.Id,
            CollectionName = "lumos_appointments",
            Action = "UPDATE",
            ChangedByJson = JsonSerializer.Serialize(new { userId = user.Id, name = user.Name, email = user.Email, role = user.Role }),
            ChangedAt = now,
            ChangesJson = "[]",
            Remarks = $"Added activity update: {item.TitleSummary}",
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);
        return StatusCode(201, new { success = true, activity = item, data = MapAppointment(entity) });
    }

    [HttpGet("{id}/activities")]
    [Authorize]
    public async Task<IActionResult> GetAppointmentActivities(string id, CancellationToken ct)
    {
        var items = await _db.AppointmentActivities.AsNoTracking()
            .Where(x => x.AppointmentId == id)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(ct);

        var mapped = items.Select(MapActivity).ToList();
        return Ok(new { success = true, count = mapped.Count, activities = mapped, data = mapped });
    }

    [HttpPost("{id}/activities")]
    [Authorize]
    public async Task<IActionResult> CreateAppointmentActivity(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var entity = new PgAppointmentActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            AppointmentId = id,
            ActivityType = GetString(body, "activityType") ?? "Other",
            Title = GetString(body, "title") ?? "Activity",
            Description = GetString(body, "description") ?? string.Empty,
            ActivityDate = DateTime.TryParse(GetString(body, "activityDate"), out var dt)
                ? DateTime.SpecifyKind(dt, DateTimeKind.Utc) : now,
            CreatedByJson = JsonSerializer.Serialize(new PgUserRef
            {
                UserId = user.Id,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role
            }),
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.AppointmentActivities.Add(entity);
        await _db.SaveChangesAsync(ct);
        return StatusCode(201, new { success = true, data = MapActivity(entity) });
    }

    [HttpGet("{id}/audit-logs")]
    [Authorize]
    public async Task<IActionResult> GetAppointmentAuditLogs(string id, CancellationToken ct)
    {
        var logs = await _db.AppointmentAuditLogs.AsNoTracking()
            .Where(x => x.RecordId == id)
            .OrderByDescending(x => x.ChangedAt)
            .ToListAsync(ct);

        var mapped = logs.Select(MapAuditLog).ToList();

        return Ok(new { success = true, count = mapped.Count, total = mapped.Count, logs = mapped, data = mapped });
    }

    private static object MapAuditLog(PgAppointmentAuditLog l) => new
    {
        _id = l.Id,
        id = l.Id,
        recordId = l.RecordId,
        collectionName = l.CollectionName,
        action = l.Action,
        changedBy = DeserializeUserRef(l.ChangedByJson),
        changedAt = l.ChangedAt,
        changes = JsonSerializer.Deserialize<JsonElement>(l.ChangesJson),
        remarks = l.Remarks,
        createdAt = l.CreatedAt,
        updatedAt = l.UpdatedAt
    };

    public static object MapAppointment(PgAppointment a) => new
    {
        _id = a.Id,
        id = a.Id,
        srNo = a.SrNo,
        clientName = a.ClientName,
        location = a.Location,
        contact = a.Contact,
        reference = a.Reference,
        referenceName = a.ReferenceName,
        internalReference = a.InternalReference,
        requirements = a.Requirements,
        appointmentDate = a.AppointmentDate,
        appointmentTime = a.AppointmentTime,
        remark = a.Remark,
        status = a.Status,
        createdBy = DeserializeUserRef(a.CreatedByJson),
        updatedBy = string.IsNullOrWhiteSpace(a.UpdatedByJson) ? null : DeserializeUserRef(a.UpdatedByJson),
        logactivity = DeserializeLogs(a.LogActivityJson),
        followUps = DeserializeFollowUps(a.FollowUpsJson),
        createdAt = a.CreatedAt,
        updatedAt = a.UpdatedAt
    };

    private static object MapActivity(PgAppointmentActivity a) => new
    {
        _id = a.Id,
        id = a.Id,
        appointmentId = a.AppointmentId,
        activityType = a.ActivityType,
        title = a.Title,
        description = a.Description,
        activityDate = a.ActivityDate,
        createdBy = DeserializeUserRef(a.CreatedByJson),
        createdAt = a.CreatedAt,
        updatedAt = a.UpdatedAt
    };

    private static PgUserRef? DeserializeUserRef(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try { return JsonSerializer.Deserialize<PgUserRef>(json, JsonOpts); }
        catch { return null; }
    }

    private static List<PgLogActivityItem> DeserializeLogs(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new();
        try { return JsonSerializer.Deserialize<List<PgLogActivityItem>>(json, JsonOpts) ?? new(); }
        catch { return new(); }
    }

    private static List<PgFollowUpItem> DeserializeFollowUps(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new();
        try { return JsonSerializer.Deserialize<List<PgFollowUpItem>>(json, JsonOpts) ?? new(); }
        catch { return new(); }
    }

    private static string? GetString(JsonElement el, string prop)
        => el.ValueKind == JsonValueKind.Object && el.TryGetProperty(prop, out var p) && p.ValueKind == JsonValueKind.String
            ? p.GetString() : null;
}
