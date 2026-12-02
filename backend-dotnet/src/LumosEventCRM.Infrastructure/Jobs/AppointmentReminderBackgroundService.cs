using System.Text.Json;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Jobs;

public class AppointmentReminderBackgroundService : BackgroundService
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<AppointmentReminderBackgroundService> _logger;
    private int _isProcessing;

    public AppointmentReminderBackgroundService(
        IServiceScopeFactory scopeFactory,
        ILogger<AppointmentReminderBackgroundService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("REMINDER ENGINE: Initializing automated appointment reminder worker (interval: 1 minute)...");

        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(1));
        try
        {
            while (!stoppingToken.IsCancellationRequested && await timer.WaitForNextTickAsync(stoppingToken))
            {
                await ProcessDueRemindersAsync(stoppingToken);
            }
        }
        catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
        {
            // Normal shutdown
        }
    }

    public async Task ProcessDueRemindersAsync(CancellationToken ct)
    {
        if (Interlocked.Exchange(ref _isProcessing, 1) == 1)
            return;

        try
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var now = DateTime.UtcNow;

            var candidates = await db.Appointments
                .Where(x => x.FollowUpsJson != "[]")
                .ToListAsync(ct);

            foreach (var appt in candidates)
            {
                var followUps = DeserializeFollowUps(appt.FollowUpsJson);
                if (followUps.Count == 0) continue;

                var changed = false;
                var logs = DeserializeLogs(appt.LogActivityJson);

                foreach (var flw in followUps)
                {
                    if (flw.Reminder?.Enabled != true || flw.Reminder.IsSent || flw.Reminder.ReminderAt is null ||
                        flw.Reminder.ReminderAt > now || flw.Status != "Pending")
                    {
                        continue;
                    }

                    flw.Reminder.IsSent = true;
                    flw.Reminder.SentAt = now;
                    flw.UpdatedAt = now;

                    logs.Add(new PgLogActivityItem
                    {
                        Id = ObjectId.GenerateNewId().ToString(),
                        ActivityType = "Follow-up Call",
                        TitleSummary = $"Reminder Dispatched for Follow-up at {flw.FollowUpTime} (Owner: {flw.AppointmentOwner?.Name ?? "Staff"})",
                        ActivityDateTime = now,
                        DetailedNotes = $"Automated reminder was dispatched for follow-up on {flw.FollowUpDate:dd/MM/yyyy} at {flw.FollowUpTime}. Client: {appt.ClientName}.",
                        CreatedByLog = new PgUserRef
                        {
                            UserId = flw.AppointmentOwner?.UserId,
                            Name = "System Reminder Engine",
                            Email = "system@lumosevent.com",
                            Role = "system"
                        },
                        CreatedAt = now
                    });

                    changed = true;
                    _logger.LogInformation(
                        "REMINDER ENGINE: Dispatched reminder for appointment {SrNo} (FollowUp ID: {FollowUpId}) to owner {Owner}",
                        appt.SrNo, flw.FollowUpId, flw.AppointmentOwner?.Name ?? "Appointment Owner");
                }

                if (changed)
                {
                    appt.FollowUpsJson = JsonSerializer.Serialize(followUps);
                    appt.LogActivityJson = JsonSerializer.Serialize(logs);
                    appt.UpdatedAt = now;
                }
            }

            await db.SaveChangesAsync(ct);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during reminder worker execution");
        }
        finally
        {
            Interlocked.Exchange(ref _isProcessing, 0);
        }
    }

    private static List<PgFollowUpItem> DeserializeFollowUps(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new();
        try { return JsonSerializer.Deserialize<List<PgFollowUpItem>>(json, JsonOpts) ?? new(); }
        catch { return new(); }
    }

    private static List<PgLogActivityItem> DeserializeLogs(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new();
        try { return JsonSerializer.Deserialize<List<PgLogActivityItem>>(json, JsonOpts) ?? new(); }
        catch { return new(); }
    }
}
