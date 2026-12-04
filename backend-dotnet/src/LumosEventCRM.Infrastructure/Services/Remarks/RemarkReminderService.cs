using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Remarks;

public interface IRemarkReminderService
{
    Task<IReadOnlyList<RemarkReminderDto>> GetRemindersAsync(string actorId, bool isAdmin, string? entityType, string? entityId, CancellationToken ct = default);
    Task<RemarkReminderDto> UpdateReminderAsync(string reminderId, ReminderRequest req, CancellationToken ct = default);
    Task<RemarkReminderDto> CompleteReminderAsync(string reminderId, string actorId, string actorName, string actorEmail, CancellationToken ct = default);
}

public class RemarkReminderService : IRemarkReminderService
{
    private readonly AppDbContext _db;

    public RemarkReminderService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<RemarkReminderDto>> GetRemindersAsync(
        string actorId,
        bool isAdmin,
        string? entityType,
        string? entityId,
        CancellationToken ct = default)
    {
        IQueryable<PgRemarkReminder> query = _db.RemarkReminders.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(entityId))
        {
            if (string.Equals(entityType, "deal", StringComparison.OrdinalIgnoreCase))
                query = query.Where(x => x.DealId == entityId);
            else
                query = query.Where(x => x.AccountId == entityId);
        }
        else if (!isAdmin)
        {
            query = query.Where(x => x.AssignedUserId == actorId || x.CreatedBy == actorId);
        }

        return await (
            from rem in query.OrderBy(x => x.IsCompleted).ThenBy(x => x.ReminderDate)
            join u in _db.Users.AsNoTracking() on rem.AssignedUserId equals u.Id into ug
            from assigned in ug.DefaultIfEmpty()
            select new RemarkReminderDto(
                rem.Id,
                rem.RemarkId,
                rem.AccountId,
                rem.DealId,
                rem.ReminderDate,
                rem.ReminderTime,
                rem.ReminderAction,
                rem.ReminderPriority,
                rem.AssignedUserId,
                assigned != null ? assigned.Name : null,
                rem.AssignedToType,
                rem.AssignedGroup,
                rem.ReminderNote,
                rem.IsCompleted,
                rem.CreatedAt
            )
        ).Take(100).ToListAsync(ct);
    }

    public async Task<RemarkReminderDto> UpdateReminderAsync(string reminderId, ReminderRequest req, CancellationToken ct = default)
    {
        var rem = await _db.RemarkReminders.FirstOrDefaultAsync(x => x.Id == reminderId, ct)
            ?? throw new KeyNotFoundException("Reminder not found.");

        if (req.ReminderDate.HasValue) rem.ReminderDate = req.ReminderDate.Value.ToUniversalTime();
        if (!string.IsNullOrWhiteSpace(req.ReminderTime)) rem.ReminderTime = req.ReminderTime.Trim();
        if (!string.IsNullOrWhiteSpace(req.ReminderAction)) rem.ReminderAction = req.ReminderAction.Trim();
        if (!string.IsNullOrWhiteSpace(req.ReminderPriority)) rem.ReminderPriority = req.ReminderPriority.Trim();
        if (!string.IsNullOrWhiteSpace(req.AssignedUserId)) rem.AssignedUserId = req.AssignedUserId.Trim();
        if (req.AssignedToType is not null) rem.AssignedToType = req.AssignedToType.Trim();
        if (req.AssignedGroup is not null) rem.AssignedGroup = req.AssignedGroup.Trim();
        if (req.ReminderNote is not null) rem.ReminderNote = req.ReminderNote.Trim();
        rem.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);

        var assignedName = await _db.Users.AsNoTracking()
            .Where(u => u.Id == rem.AssignedUserId)
            .Select(u => u.Name)
            .FirstOrDefaultAsync(ct);

        return new RemarkReminderDto(
            rem.Id, rem.RemarkId, rem.AccountId, rem.DealId,
            rem.ReminderDate, rem.ReminderTime, rem.ReminderAction, rem.ReminderPriority,
            rem.AssignedUserId, assignedName, rem.AssignedToType, rem.AssignedGroup,
            rem.ReminderNote, rem.IsCompleted, rem.CreatedAt);
    }

    public async Task<RemarkReminderDto> CompleteReminderAsync(
        string reminderId,
        string actorId,
        string actorName,
        string actorEmail,
        CancellationToken ct = default)
    {
        var rem = await _db.RemarkReminders.FirstOrDefaultAsync(x => x.Id == reminderId, ct)
            ?? throw new KeyNotFoundException("Reminder not found.");

        var now = DateTime.UtcNow;
        rem.IsCompleted = true;
        rem.UpdatedAt = now;

        var targetType = !string.IsNullOrWhiteSpace(rem.DealId) ? "deal" : "account";
        var targetId = !string.IsNullOrWhiteSpace(rem.DealId) ? rem.DealId! : (rem.AccountId ?? string.Empty);

        if (!string.IsNullOrWhiteSpace(targetId))
        {
            _db.CrmActivities.Add(new PgCrmActivity
            {
                Id = ObjectId.GenerateNewId().ToString(),
                EntityType = targetType,
                EntityId = targetId,
                Tab = "system",
                Title = "Reminder Completed",
                Notes = $"{rem.ReminderAction} reminder marked completed.",
                CreatedBy = actorId,
                CreatedByName = actorName,
                CreatedByEmail = actorEmail,
                CreatedAt = now,
                UpdatedAt = now
            });
        }

        await _db.SaveChangesAsync(ct);

        var assignedName = await _db.Users.AsNoTracking()
            .Where(u => u.Id == rem.AssignedUserId)
            .Select(u => u.Name)
            .FirstOrDefaultAsync(ct);

        return new RemarkReminderDto(
            rem.Id, rem.RemarkId, rem.AccountId, rem.DealId,
            rem.ReminderDate, rem.ReminderTime, rem.ReminderAction, rem.ReminderPriority,
            rem.AssignedUserId, assignedName, rem.AssignedToType, rem.AssignedGroup,
            rem.ReminderNote, rem.IsCompleted, rem.CreatedAt);
    }
}
