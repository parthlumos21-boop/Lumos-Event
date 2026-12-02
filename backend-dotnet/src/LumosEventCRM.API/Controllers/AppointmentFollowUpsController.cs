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
[Authorize]
[Route("api/appointments")]
public class AppointmentFollowUpsController : ControllerBase
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };
    private readonly AppDbContext _db;

    public AppointmentFollowUpsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet("reminders/due")]
    public async Task<IActionResult> GetDueReminders(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;

        var appts = await _db.Appointments.AsNoTracking()
            .Where(x => x.FollowUpsJson != "[]")
            .ToListAsync(ct);

        var due = new List<object>();

        foreach (var appt in appts)
        {
            var followUps = DeserializeFollowUps(appt.FollowUpsJson);
            foreach (var flw in followUps)
            {
                if (flw.Status == "Pending" && flw.Reminder?.Enabled == true && flw.Reminder.ReminderAt <= now)
                {
                    if (user.IsAdmin ||
                        flw.AppointmentOwner?.UserId == user.Id ||
                        flw.AssignedTo?.UserId == user.Id ||
                        flw.CreatedBy?.UserId == user.Id)
                    {
                        due.Add(new
                        {
                            appointmentId = appt.Id,
                            srNo = appt.SrNo,
                            clientName = appt.ClientName,
                            followUp = flw
                        });
                    }
                }
            }
        }

        return Ok(new { success = true, count = due.Count, data = due });
    }

    [HttpGet("{id}/follow-ups")]
    public async Task<IActionResult> GetFollowUps(string id, CancellationToken ct)
    {
        var appt = await _db.Appointments.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (appt is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var followUps = DeserializeFollowUps(appt.FollowUpsJson);
        return Ok(new { success = true, count = followUps.Count, data = followUps });
    }

    [HttpPost("{id}/follow-ups")]
    public async Task<IActionResult> CreateFollowUp(string id, [FromBody] JsonElement body, CancellationToken ct)
    {
        var followUpDateStr = GetString(body, "followUpDate");
        var followUpTime = GetString(body, "followUpTime");
        if (string.IsNullOrWhiteSpace(followUpDateStr) || string.IsNullOrWhiteSpace(followUpTime))
            return BadRequest(new { success = false, message = "Follow-up Date and Time are required." });

        var appt = await _db.Appointments.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (appt is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var user = User.ToCurrentUser();
        var now = DateTime.UtcNow;
        var apptCreatedBy = DeserializeUserRef(appt.CreatedByJson);

        var apptOwner = new PgUserRef
        {
            UserId = apptCreatedBy?.UserId ?? user.Id,
            Name = apptCreatedBy?.Name ?? "Appointment Owner",
            Email = apptCreatedBy?.Email ?? user.Email,
            Role = apptCreatedBy?.Role ?? "employee"
        };

        PgUserRef? assignedStaff = null;
        var assignedToUserId = GetString(body, "assignedToUserId");
        if (!string.IsNullOrWhiteSpace(assignedToUserId))
        {
            var assignedUser = await _db.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Id == assignedToUserId, ct);
            if (assignedUser is not null)
            {
                assignedStaff = new PgUserRef
                {
                    UserId = assignedUser.Id,
                    Name = assignedUser.Name,
                    Email = assignedUser.Email,
                    Role = assignedUser.Role
                };
            }
        }

        var creator = new PgUserRef
        {
            UserId = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role
        };

        var reminderEnabled = GetNestedBool(body, "reminder", "enabled") ?? true;
        var reminderBefore = GetNestedInt(body, "reminder", "reminderBefore") ?? 15;
        var reminderAt = reminderEnabled ? CalculateReminderTimestampIst(followUpDateStr, followUpTime, reminderBefore) : null;

        var recipients = new List<PgNotifyRecipient>();
        if (!string.IsNullOrWhiteSpace(apptOwner.UserId))
        {
            recipients.Add(new PgNotifyRecipient
            {
                Id = ObjectId.GenerateNewId().ToString(),
                UserId = apptOwner.UserId,
                Email = apptOwner.Email,
                Name = apptOwner.Name,
                Role = apptOwner.Role,
                IsNotified = false
            });
        }

        var followUp = new PgFollowUpItem
        {
            Id = ObjectId.GenerateNewId().ToString(),
            FollowUpId = $"flw_{ObjectId.GenerateNewId()}",
            FollowUpDate = DateTime.TryParse(followUpDateStr, out var fDt) ? DateTime.SpecifyKind(fDt, DateTimeKind.Utc) : now,
            FollowUpTime = followUpTime.Trim(),
            Notes = GetString(body, "notes") ?? string.Empty,
            AppointmentOwner = apptOwner,
            AssignedTo = assignedStaff,
            Reminder = new PgFollowUpReminder
            {
                Enabled = reminderEnabled,
                ReminderBefore = reminderBefore,
                ReminderUnit = "minutes",
                ReminderAt = reminderAt,
                IsSent = false,
                NotifyRecipients = recipients
            },
            Status = "Pending",
            CreatedBy = creator,
            CreatedAt = now,
            UpdatedAt = now
        };

        var followUps = DeserializeFollowUps(appt.FollowUpsJson);
        followUps.Add(followUp);
        appt.FollowUpsJson = JsonSerializer.Serialize(followUps);
        appt.UpdatedAt = now;

        await _db.SaveChangesAsync(ct);

        return StatusCode(201, new { success = true, message = "Follow-up scheduled.", data = followUp, appointment = AppointmentsController.MapAppointment(appt) });
    }

    [HttpPatch("{id}/follow-ups/{followUpId}")]
    [HttpPut("{id}/follow-ups/{followUpId}")]
    [HttpPatch("{id}/follow-ups/{followUpId}/status")]
    public async Task<IActionResult> UpdateFollowUp(string id, string followUpId, [FromBody] JsonElement body, CancellationToken ct)
    {
        var appt = await _db.Appointments.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (appt is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var followUps = DeserializeFollowUps(appt.FollowUpsJson);
        var target = followUps.FirstOrDefault(f => f.FollowUpId == followUpId || f.Id == followUpId);
        if (target is null)
            return NotFound(new { success = false, message = "Follow-up not found." });

        var now = DateTime.UtcNow;
        var status = GetString(body, "status");
        if (!string.IsNullOrWhiteSpace(status))
        {
            target.Status = status;
            if (status == "Completed")
                target.CompletedAt = now;
        }

        var notes = GetString(body, "notes");
        if (notes is not null)
            target.Notes = notes;

        target.UpdatedAt = now;
        appt.FollowUpsJson = JsonSerializer.Serialize(followUps);
        appt.UpdatedAt = now;

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Follow-up updated.", data = AppointmentsController.MapAppointment(appt) });
    }

    [HttpDelete("{id}/follow-ups/{followUpId}")]
    public async Task<IActionResult> DeleteFollowUp(string id, string followUpId, CancellationToken ct)
    {
        var appt = await _db.Appointments.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (appt is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var followUps = DeserializeFollowUps(appt.FollowUpsJson);
        followUps.RemoveAll(f => f.FollowUpId == followUpId || f.Id == followUpId);
        appt.FollowUpsJson = JsonSerializer.Serialize(followUps);
        appt.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, message = "Follow-up deleted.", data = AppointmentsController.MapAppointment(appt) });
    }

    [HttpPatch("{id}/follow-ups/{followUpId}/acknowledge")]
    public async Task<IActionResult> AcknowledgeReminder(string id, string followUpId, CancellationToken ct)
    {
        var appt = await _db.Appointments.FirstOrDefaultAsync(x => x.Id == id, ct);
        if (appt is null)
            return NotFound(new { success = false, message = "Appointment not found." });

        var followUps = DeserializeFollowUps(appt.FollowUpsJson);
        var target = followUps.FirstOrDefault(f => f.FollowUpId == followUpId || f.Id == followUpId);
        if (target is null)
            return NotFound(new { success = false, message = "Follow-up not found." });

        var now = DateTime.UtcNow;
        target.Reminder.IsSent = true;
        target.Reminder.SentAt = now;
        target.UpdatedAt = now;

        appt.FollowUpsJson = JsonSerializer.Serialize(followUps);
        appt.UpdatedAt = now;
        await _db.SaveChangesAsync(ct);

        return Ok(new { success = true, message = "Reminder acknowledged." });
    }

    private static DateTime? CalculateReminderTimestampIst(string dateStr, string timeStr, int reminderBeforeMinutes)
    {
        var rawDate = dateStr.Split('T')[0];
        var dateParts = rawDate.Split('-');
        var timeParts = timeStr.Split(':');
        if (dateParts.Length != 3 || timeParts.Length < 2) return null;

        if (!int.TryParse(dateParts[0], out var y) || !int.TryParse(dateParts[1], out var m) || !int.TryParse(dateParts[2], out var d) ||
            !int.TryParse(timeParts[0], out var hh) || !int.TryParse(timeParts[1], out var mm))
            return null;

        var meetingIstAsUtc = new DateTime(y, m, d, hh, mm, 0, DateTimeKind.Utc);
        var meetingUtc = meetingIstAsUtc.AddMinutes(-330);
        return meetingUtc.AddMinutes(-(reminderBeforeMinutes > 0 ? reminderBeforeMinutes : 15));
    }

    private static PgUserRef? DeserializeUserRef(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try { return JsonSerializer.Deserialize<PgUserRef>(json, JsonOpts); }
        catch { return null; }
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

    private static bool? GetNestedBool(JsonElement el, string parent, string prop)
    {
        if (el.ValueKind != JsonValueKind.Object || !el.TryGetProperty(parent, out var p) || p.ValueKind != JsonValueKind.Object)
            return null;
        return p.TryGetProperty(prop, out var v) && (v.ValueKind == JsonValueKind.True || v.ValueKind == JsonValueKind.False)
            ? v.GetBoolean() : null;
    }

    private static int? GetNestedInt(JsonElement el, string parent, string prop)
    {
        if (el.ValueKind != JsonValueKind.Object || !el.TryGetProperty(parent, out var p) || p.ValueKind != JsonValueKind.Object)
            return null;
        return p.TryGetProperty(prop, out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetInt32(out var n)
            ? n : null;
    }
}
