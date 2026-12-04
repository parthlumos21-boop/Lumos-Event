using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Remarks;

public interface IRemarkService
{
    Task<RemarkResponseDto> CreateRemarkAsync(CreateRemarkRequest req, string actorId, string actorName, string actorEmail, CancellationToken ct = default);
    Task<PagedRemarksResponseDto> GetAccountRemarksAsync(string accountId, int page, int limit, CancellationToken ct = default);
    Task<PagedRemarksResponseDto> GetDealRemarksAsync(string dealId, int page, int limit, CancellationToken ct = default);
    Task<RemarkResponseDto> UpdateRemarkAsync(string remarkId, UpdateRemarkRequest req, string actorId, bool isAdmin, CancellationToken ct = default);
}

public class RemarkService : IRemarkService
{
    private static readonly HashSet<string> AllowedCategories = new(StringComparer.OrdinalIgnoreCase)
    {
        "feedback", "general", "call-log"
    };

    private readonly AppDbContext _db;

    public RemarkService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<RemarkResponseDto> CreateRemarkAsync(
        CreateRemarkRequest req,
        string actorId,
        string actorName,
        string actorEmail,
        CancellationToken ct = default)
    {
        var entityType = req.EntityType?.Trim().ToLowerInvariant();
        if (entityType != "account" && entityType != "deal")
            throw new ArgumentException("entityType must be 'account' or 'deal'.");

        if (string.IsNullOrWhiteSpace(req.EntityId))
            throw new ArgumentException("entityId is required.");

        var category = req.Category?.Trim().ToLowerInvariant() ?? string.Empty;
        if (!AllowedCategories.Contains(category))
            throw new ArgumentException("category must be 'feedback', 'general', or 'call-log'.");

        var content = req.Content?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(content))
            throw new ArgumentException("Remark content cannot be empty.");

        int? durationMins = null;
        if (category == "call-log")
        {
            if (string.IsNullOrWhiteSpace(req.StartTime) || string.IsNullOrWhiteSpace(req.EndTime))
                throw new ArgumentException("Start time and end time are required for a Call Log.");

            if (!TimeSpan.TryParse(req.StartTime, out var startTs) || !TimeSpan.TryParse(req.EndTime, out var endTs))
                throw new ArgumentException("Invalid start or end time format (expected HH:mm).");

            var startMin = (int)startTs.TotalMinutes;
            var endMin = (int)endTs.TotalMinutes;
            if (endMin == startMin)
                throw new ArgumentException("End time must differ from start time.");

            if (endMin < startMin)
            {
                if (!req.AllowOvernight)
                    throw new ArgumentException("End time must be after start time.");
                durationMins = (24 * 60 - startMin) + endMin;
            }
            else
            {
                durationMins = endMin - startMin;
            }
        }

        string? accountId = null;
        string? dealId = null;
        var now = DateTime.UtcNow;

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        if (entityType == "account")
        {
            var lead = await _db.Leads.FirstOrDefaultAsync(x => x.Id == req.EntityId && !x.IsDeleted, ct)
                ?? throw new KeyNotFoundException("Account not found.");
            accountId = lead.Id;
            lead.UpdatedAt = now;
        }
        else
        {
            var deal = await _db.Deals.FirstOrDefaultAsync(x => x.Id == req.EntityId, ct)
                ?? throw new KeyNotFoundException("Deal not found.");
            dealId = deal.Id;
            deal.UpdatedAt = now;
        }

        var remark = new PgRemark
        {
            Id = ObjectId.GenerateNewId().ToString(),
            AccountId = accountId,
            DealId = dealId,
            RelatedEntityId = req.EntityId,
            RelatedEntityType = entityType,
            Category = category,
            Content = content,
            StartTime = req.StartTime?.Trim(),
            EndTime = req.EndTime?.Trim(),
            CallDurationMinutes = durationMins,
            RemarkDate = req.RemarkDate?.ToUniversalTime() ?? now,
            CreatedBy = actorId,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Remarks.Add(remark);

        RemarkReminderDto? reminderDto = null;
        if (category == "general" && req.Reminder?.Enabled == true)
        {
            var remDate = req.Reminder.ReminderDate?.ToUniversalTime() ?? now.Date;
            var remTime = string.IsNullOrWhiteSpace(req.Reminder.ReminderTime) ? "09:00" : req.Reminder.ReminderTime.Trim();
            var remAction = string.IsNullOrWhiteSpace(req.Reminder.ReminderAction) ? "Follow Up" : req.Reminder.ReminderAction.Trim();
            var remPriority = string.IsNullOrWhiteSpace(req.Reminder.ReminderPriority) ? "Medium" : req.Reminder.ReminderPriority.Trim();

            var reminder = new PgRemarkReminder
            {
                Id = ObjectId.GenerateNewId().ToString(),
                RemarkId = remark.Id,
                AccountId = accountId,
                DealId = dealId,
                ReminderDate = remDate,
                ReminderTime = remTime,
                ReminderAction = remAction,
                ReminderPriority = remPriority,
                AssignedUserId = string.IsNullOrWhiteSpace(req.Reminder.AssignedUserId) ? actorId : req.Reminder.AssignedUserId.Trim(),
                AssignedToType = req.Reminder.AssignedToType?.Trim(),
                AssignedGroup = req.Reminder.AssignedGroup?.Trim(),
                ReminderNote = req.Reminder.ReminderNote?.Trim(),
                IsCompleted = false,
                CreatedBy = actorId,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.RemarkReminders.Add(reminder);

            _db.CrmActivities.Add(new PgCrmActivity
            {
                Id = ObjectId.GenerateNewId().ToString(),
                EntityType = entityType,
                EntityId = req.EntityId,
                Tab = "system",
                Title = "Reminder Created",
                Notes = $"{remAction} ({remPriority}) scheduled for {remDate:dd MMM yyyy} at {remTime}.",
                CreatedBy = actorId,
                CreatedByName = actorName,
                CreatedByEmail = actorEmail,
                CreatedAt = now,
                UpdatedAt = now
            });

            var assignedName = await _db.Users.AsNoTracking()
                .Where(u => u.Id == reminder.AssignedUserId)
                .Select(u => u.Name)
                .FirstOrDefaultAsync(ct);

            reminderDto = new RemarkReminderDto(
                reminder.Id,
                reminder.RemarkId,
                reminder.AccountId,
                reminder.DealId,
                reminder.ReminderDate,
                reminder.ReminderTime,
                reminder.ReminderAction,
                reminder.ReminderPriority,
                reminder.AssignedUserId,
                assignedName,
                reminder.AssignedToType,
                reminder.AssignedGroup,
                reminder.ReminderNote,
                reminder.IsCompleted,
                reminder.CreatedAt
            );
        }

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return new RemarkResponseDto(
            remark.Id,
            remark.AccountId,
            remark.DealId,
            remark.RelatedEntityId,
            remark.RelatedEntityType,
            remark.Category,
            remark.Content,
            remark.StartTime,
            remark.EndTime,
            remark.CallDurationMinutes,
            remark.RemarkDate,
            remark.CreatedBy,
            actorName,
            remark.CreatedAt,
            remark.UpdatedAt,
            reminderDto
        );
    }

    public Task<PagedRemarksResponseDto> GetAccountRemarksAsync(string accountId, int page, int limit, CancellationToken ct = default)
        => QueryRemarksAsync(isAccount: true, accountId, page, limit, ct);

    public Task<PagedRemarksResponseDto> GetDealRemarksAsync(string dealId, int page, int limit, CancellationToken ct = default)
        => QueryRemarksAsync(isAccount: false, dealId, page, limit, ct);

    private async Task<PagedRemarksResponseDto> QueryRemarksAsync(bool isAccount, string entityId, int page, int limit, CancellationToken ct)
    {
        var p = Math.Max(1, page);
        var l = Math.Clamp(limit, 1, 100);

        var expectedType = isAccount ? "account" : "deal";
        IQueryable<PgRemark> baseQuery = _db.Remarks.AsNoTracking()
            .Where(x => x.RelatedEntityType == expectedType && x.RelatedEntityId == entityId);

        var total = await baseQuery.CountAsync(ct);
        var totalPages = Math.Max(1, (int)Math.Ceiling(total / (double)l));

        var rows = await (
            from r in baseQuery.OrderByDescending(x => x.CreatedAt).Skip((p - 1) * l).Take(l)
            join u in _db.Users.AsNoTracking() on r.CreatedBy equals u.Id into ug
            from creator in ug.DefaultIfEmpty()
            join rem in _db.RemarkReminders.AsNoTracking() on r.Id equals rem.RemarkId into rg
            from reminder in rg.DefaultIfEmpty()
            join au in _db.Users.AsNoTracking() on reminder.AssignedUserId equals au.Id into aug
            from assigned in aug.DefaultIfEmpty()
            select new RemarkResponseDto(
                r.Id,
                r.AccountId,
                r.DealId,
                r.RelatedEntityId,
                r.RelatedEntityType,
                r.Category,
                r.Content,
                r.StartTime,
                r.EndTime,
                r.CallDurationMinutes,
                r.RemarkDate,
                r.CreatedBy,
                creator != null ? creator.Name : "Staff",
                r.CreatedAt,
                r.UpdatedAt,
                reminder != null
                    ? new RemarkReminderDto(
                        reminder.Id,
                        reminder.RemarkId,
                        reminder.AccountId,
                        reminder.DealId,
                        reminder.ReminderDate,
                        reminder.ReminderTime,
                        reminder.ReminderAction,
                        reminder.ReminderPriority,
                        reminder.AssignedUserId,
                        assigned != null ? assigned.Name : null,
                        reminder.AssignedToType,
                        reminder.AssignedGroup,
                        reminder.ReminderNote,
                        reminder.IsCompleted,
                        reminder.CreatedAt)
                    : null
            )
        ).ToListAsync(ct);

        return new PagedRemarksResponseDto(rows, total, p, l, totalPages);
    }

    public async Task<RemarkResponseDto> UpdateRemarkAsync(
        string remarkId,
        UpdateRemarkRequest req,
        string actorId,
        bool isAdmin,
        CancellationToken ct = default)
    {
        var content = req.Content?.Trim() ?? string.Empty;
        if (string.IsNullOrWhiteSpace(content))
            throw new ArgumentException("Remark content cannot be empty.");

        var remark = await _db.Remarks.FirstOrDefaultAsync(x => x.Id == remarkId, ct)
            ?? throw new KeyNotFoundException("Remark not found.");

        if (!isAdmin && remark.CreatedBy != actorId)
            throw new UnauthorizedAccessException("Only the creator or an admin can edit this remark.");

        remark.Content = content;
        remark.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var creatorName = await _db.Users.AsNoTracking()
            .Where(u => u.Id == remark.CreatedBy)
            .Select(u => u.Name)
            .FirstOrDefaultAsync(ct) ?? "Staff";

        return new RemarkResponseDto(
            remark.Id,
            remark.AccountId,
            remark.DealId,
            remark.RelatedEntityId,
            remark.RelatedEntityType,
            remark.Category,
            remark.Content,
            remark.StartTime,
            remark.EndTime,
            remark.CallDurationMinutes,
            remark.RemarkDate,
            remark.CreatedBy,
            creatorName,
            remark.CreatedAt,
            remark.UpdatedAt,
            null
        );
    }
}
