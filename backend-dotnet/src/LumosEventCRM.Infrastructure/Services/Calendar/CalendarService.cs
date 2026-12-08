using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Calendar;

public sealed record CalendarItemDto(
    string Id,
    string Title,
    string? Description,
    string ItemType,
    string SourceModule,
    string? RelatedEntityId,
    DateTime StartAt,
    string Status,
    string AssignedToUserId,
    string AssignedToName,
    string CreatedByName
);

public sealed record CreateCalendarReminderRequest(
    string Title,
    string? Description,
    string? SourceModule,
    string? RelatedEntityId,
    DateTime StartAt,
    string? AssignedToUserId
);

public sealed record UpdateCalendarStatusRequest(string Status);

public interface ICalendarService
{
    Task<IReadOnlyList<CalendarItemDto>> GetItemsAsync(
        string userId,
        bool isAdmin,
        DateTime startDate,
        DateTime endDate,
        string? sourceModule,
        string? status,
        string? search,
        CancellationToken ct);

    Task<CalendarItemDto> CreateAsync(
        string userId,
        string userName,
        string userEmail,
        CreateCalendarReminderRequest req,
        CancellationToken ct);

    Task UpdateStatusAsync(string id, string userId, bool isAdmin, string status, CancellationToken ct);
}

public class CalendarService : ICalendarService
{
    private readonly AppDbContext _db;

    public CalendarService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<CalendarItemDto>> GetItemsAsync(
        string userId,
        bool isAdmin,
        DateTime startDate,
        DateTime endDate,
        string? sourceModule,
        string? status,
        string? search,
        CancellationToken ct)
    {
        var startUtc = DateTime.SpecifyKind(startDate.Date, DateTimeKind.Utc);
        var endUtc = DateTime.SpecifyKind(endDate.Date.AddDays(1), DateTimeKind.Utc);
        var items = new List<CalendarItemDto>();

        var includeReminders = string.IsNullOrWhiteSpace(sourceModule) ||
                               !string.Equals(sourceModule, "appointments", StringComparison.OrdinalIgnoreCase);
        var includeAppointments = string.IsNullOrWhiteSpace(sourceModule) ||
                                  string.Equals(sourceModule, "appointments", StringComparison.OrdinalIgnoreCase);

        if (includeReminders)
        {
            var rQuery = _db.CrmReminders.AsNoTracking()
                .Where(r => r.RemindAt >= startUtc && r.RemindAt < endUtc);

            if (!isAdmin)
                rQuery = rQuery.Where(r => r.AssignedToUserId == userId || r.CreatedBy == userId);

            if (!string.IsNullOrWhiteSpace(sourceModule) && !string.Equals(sourceModule, "all", StringComparison.OrdinalIgnoreCase))
                rQuery = rQuery.Where(r => r.EntityType == sourceModule.Trim().ToLower());

            if (!string.IsNullOrWhiteSpace(status))
                rQuery = rQuery.Where(r => r.Status == status.Trim());

            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim().ToLower();
                rQuery = rQuery.Where(r => r.Title.ToLower().Contains(s) || (r.Description != null && r.Description.ToLower().Contains(s)));
            }

            var reminders = await rQuery
                .OrderBy(r => r.RemindAt)
                .Take(200)
                .Select(r => new CalendarItemDto(
                    r.Id,
                    r.Title,
                    r.Description,
                    "reminder",
                    r.EntityType,
                    r.EntityId,
                    r.RemindAt,
                    r.Status,
                    r.AssignedToUserId ?? string.Empty,
                    r.AssignedToName ?? "-",
                    r.CreatedByName ?? "-"
                ))
                .ToListAsync(ct);

            items.AddRange(reminders);
        }

        if (includeAppointments)
        {
            var aQuery = _db.Appointments.AsNoTracking()
                .Where(a => a.AppointmentDate >= startUtc && a.AppointmentDate < endUtc);

            if (!isAdmin)
                aQuery = aQuery.Where(a => a.CreatedByUserId == userId);

            if (!string.IsNullOrWhiteSpace(status))
                aQuery = aQuery.Where(a => a.Status == status.Trim());

            if (!string.IsNullOrWhiteSpace(search))
            {
                var s = search.Trim().ToLower();
                aQuery = aQuery.Where(a =>
                    a.ClientName.ToLower().Contains(s) ||
                    a.Requirements.ToLower().Contains(s) ||
                    a.Remark.ToLower().Contains(s));
            }

            var appointments = await aQuery
                .OrderBy(a => a.AppointmentDate)
                .Take(200)
                .Select(a => new CalendarItemDto(
                    a.Id,
                    $"Appointment: {a.ClientName}",
                    string.IsNullOrWhiteSpace(a.Requirements) ? a.Remark : a.Requirements,
                    "event",
                    "appointments",
                    a.Id,
                    a.AppointmentDate,
                    a.Status,
                    a.CreatedByUserId ?? string.Empty,
                    string.IsNullOrWhiteSpace(a.ReferenceName) ? a.Location : a.ReferenceName,
                    "-"
                ))
                .ToListAsync(ct);

            items.AddRange(appointments);
        }

        return items.OrderBy(x => x.StartAt).ToList();
    }

    public async Task<CalendarItemDto> CreateAsync(
        string userId,
        string userName,
        string userEmail,
        CreateCalendarReminderRequest req,
        CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.Title))
            throw new ArgumentException("Title is required.");

        var assignedId = string.IsNullOrWhiteSpace(req.AssignedToUserId) ? userId : req.AssignedToUserId.Trim();
        var assignedName = userName;
        var assignedEmail = userEmail;

        if (!string.Equals(assignedId, userId, StringComparison.OrdinalIgnoreCase))
        {
            var u = await _db.Users.AsNoTracking()
                .Where(x => x.Id == assignedId)
                .Select(x => new { x.Name, x.Email })
                .FirstOrDefaultAsync(ct);
            assignedName = u?.Name ?? userName;
            assignedEmail = u?.Email ?? string.Empty;
        }

        var now = DateTime.UtcNow;
        var entity = new PgCrmReminder
        {
            Id = Guid.NewGuid().ToString("N"),
            EntityType = string.IsNullOrWhiteSpace(req.SourceModule) ? "personal" : req.SourceModule.Trim().ToLower(),
            EntityId = req.RelatedEntityId?.Trim() ?? string.Empty,
            Title = req.Title.Trim(),
            Description = req.Description?.Trim(),
            RemindAt = DateTime.SpecifyKind(req.StartAt, DateTimeKind.Utc),
            AssignedToUserId = assignedId,
            AssignedToName = assignedName,
            AssignedToEmail = assignedEmail,
            Status = "Pending",
            CreatedBy = userId,
            CreatedByName = userName,
            CreatedByEmail = userEmail,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.CrmReminders.Add(entity);
        await _db.SaveChangesAsync(ct);

        return new CalendarItemDto(
            entity.Id,
            entity.Title,
            entity.Description,
            "reminder",
            entity.EntityType,
            entity.EntityId,
            entity.RemindAt,
            entity.Status,
            entity.AssignedToUserId ?? string.Empty,
            entity.AssignedToName ?? "-",
            entity.CreatedByName ?? "-"
        );
    }

    public async Task UpdateStatusAsync(string id, string userId, bool isAdmin, string status, CancellationToken ct)
    {
        var reminder = await _db.CrmReminders.FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new KeyNotFoundException("Reminder not found.");

        if (!isAdmin && reminder.AssignedToUserId != userId && reminder.CreatedBy != userId)
            throw new UnauthorizedAccessException("Not authorized to update this reminder.");

        reminder.Status = string.IsNullOrWhiteSpace(status) ? "Completed" : status.Trim();
        reminder.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
    }
}
