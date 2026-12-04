using System.Globalization;
using LumosEventCRM.Application.DTOs.Crm;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Crm;

public interface IAccountReassignmentService
{
    Task<PgLeadAccount> ReassignAsync(string accountId, ReassignAccountRequest req, ReassignmentActorContext actor, CancellationToken ct);
}

public interface IDealReassignmentService
{
    Task<PgDeal> ReassignAsync(string dealId, ReassignDealRequest req, ReassignmentActorContext actor, CancellationToken ct);
}

internal static class ReassignmentHelper
{
    public static async Task<PgUser> ResolveTargetUserAsync(AppDbContext db, string? ownerUserId, long? ownerCode, CancellationToken ct)
    {
        PgUser? target = null;
        if (!string.IsNullOrWhiteSpace(ownerUserId))
        {
            var id = ownerUserId.Trim();
            target = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct);
        }
        else if (ownerCode.HasValue && ownerCode.Value > 0)
        {
            target = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.OwnerCode == ownerCode.Value, ct);
        }

        if (target is null)
            throw new ReassignmentValidationException("A valid new owner (ownerUserId or ownerCode) is required.");

        return target;
    }

    public static DateTime ParseReminderUtc(string? remindAt, string? reminderDate, string? reminderTime, string? reminderTiming, DateTime nowUtc)
    {
        if (string.Equals(reminderTiming, "Now", StringComparison.OrdinalIgnoreCase))
            return nowUtc;

        if (!string.IsNullOrWhiteSpace(remindAt) &&
            DateTimeOffset.TryParse(remindAt, CultureInfo.InvariantCulture, DateTimeStyles.RoundtripKind, out var dto))
        {
            return dto.UtcDateTime;
        }

        if (!string.IsNullOrWhiteSpace(reminderDate) &&
            DateTime.TryParseExact(
                $"{reminderDate.Trim()} {(string.IsNullOrWhiteSpace(reminderTime) ? "10:00" : reminderTime.Trim())}",
                new[] { "yyyy-MM-dd HH:mm", "yyyy-MM-dd HH:mm:ss" },
                CultureInfo.InvariantCulture,
                DateTimeStyles.AssumeLocal,
                out var localDt))
        {
            return localDt.ToUniversalTime();
        }

        throw new ReassignmentValidationException("Valid reminderDate and reminderTime are required when reminderTiming is 'Different Time'.");
    }
}

public sealed class AccountReassignmentService : IAccountReassignmentService
{
    private readonly AppDbContext _db;

    public AccountReassignmentService(AppDbContext db) => _db = db;

    public async Task<PgLeadAccount> ReassignAsync(string accountId, ReassignAccountRequest req, ReassignmentActorContext actor, CancellationToken ct)
    {
        if (!actor.IsAdmin && !actor.HasExplicitReassignPermission)
            throw new ReassignmentForbiddenException("You do not have permission to reassign accounts.");

        var entity = await _db.Leads.FirstOrDefaultAsync(x => x.Id == accountId && !x.IsDeleted, ct)
            ?? throw new ReassignmentNotFoundException("Account not found.");

        var targetUser = await ReassignmentHelper.ResolveTargetUserAsync(_db, req.OwnerUserId, req.OwnerCode, ct);
        var description = string.IsNullOrWhiteSpace(req.Description) ? req.Reason?.Trim() : req.Description.Trim();
        var now = DateTime.UtcNow;

        var prevOwnerId = entity.OwnerUserId;
        var prevOwnerCode = entity.OwnerCode;
        var prevOwnerName = entity.AccountOwner;

        DateTime? remindAtUtc = null;
        if (req.AddReminder)
        {
            remindAtUtc = ReassignmentHelper.ParseReminderUtc(req.RemindAt, req.ReminderDate, req.ReminderTime, req.ReminderTiming, now);
        }

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        entity.OwnerUserId = targetUser.Id;
        entity.OwnerCode = targetUser.OwnerCode;
        entity.AccountOwner = targetUser.Name;
        entity.AccountOwnerEmail = targetUser.Email;
        entity.ReassignedAt = now;
        entity.UpdatedAt = now;

        _db.AccountOwnershipHistories.Add(new PgAccountOwnershipHistory
        {
            AccountId = entity.Id,
            FromOwnerUserId = prevOwnerId,
            FromOwnerCode = prevOwnerCode,
            ToOwnerUserId = targetUser.Id,
            ToOwnerCode = targetUser.OwnerCode,
            ReassignedBy = actor.UserId,
            Reason = description,
            ReassignedAt = now
        });

        // Synchronize account-only quotations (strictly skip deal quotations)
        await _db.CrmQuotations
            .Where(q => q.EntityType == "account" && q.EntityId == entity.Id)
            .ExecuteUpdateAsync(s => s
                .SetProperty(q => q.AccountOwner, targetUser.Name)
                .SetProperty(q => q.SelectedAccountOwner, targetUser.Name)
                .SetProperty(q => q.UpdatedAt, now), ct);

        _db.CrmActivities.Add(new PgCrmActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = "account",
            EntityId = entity.Id,
            Tab = "system",
            Title = "Account Reassigned",
            Notes = $"Account owner changed from {prevOwnerName ?? "Unassigned"} to {targetUser.Name}",
            CreatedBy = actor.UserId,
            CreatedByName = actor.Name,
            CreatedByEmail = actor.Email,
            CreatedAt = now,
            UpdatedAt = now
        });

        if (!string.IsNullOrWhiteSpace(description))
        {
            _db.CrmActivities.Add(new PgCrmActivity
            {
                Id = ObjectId.GenerateNewId().ToString(),
                EntityType = "account",
                EntityId = entity.Id,
                Tab = "general",
                Title = "Re-assign Note",
                Notes = description,
                CreatedBy = actor.UserId,
                CreatedByName = actor.Name,
                CreatedByEmail = actor.Email,
                CreatedAt = now,
                UpdatedAt = now
            });
        }

        if (req.AddReminder && remindAtUtc.HasValue)
        {
            var msg = string.IsNullOrWhiteSpace(req.Message)
                ? "Account has been assigned to you"
                : req.Message.Trim();

            _db.CrmReminders.Add(new PgCrmReminder
            {
                Id = ObjectId.GenerateNewId().ToString(),
                EntityType = "account",
                EntityId = entity.Id,
                Title = string.IsNullOrWhiteSpace(req.ReminderTiming)
                    ? "Account Assignment Reminder"
                    : $"Account Assignment Reminder ({req.ReminderTiming})",
                Description = msg,
                RemindAt = remindAtUtc.Value,
                AssignedToUserId = targetUser.Id,
                AssignedToName = targetUser.Name,
                Status = "Pending",
                CreatedBy = actor.UserId,
                CreatedByName = actor.Name,
                CreatedByEmail = actor.Email,
                CreatedAt = now,
                UpdatedAt = now
            });
        }

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return entity;
    }
}

public sealed class DealReassignmentService : IDealReassignmentService
{
    private readonly AppDbContext _db;

    public DealReassignmentService(AppDbContext db) => _db = db;

    public async Task<PgDeal> ReassignAsync(string dealId, ReassignDealRequest req, ReassignmentActorContext actor, CancellationToken ct)
    {
        if (!actor.IsAdmin && !actor.HasExplicitReassignPermission)
            throw new ReassignmentForbiddenException("You do not have permission to reassign deals.");

        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == dealId && !x.IsDeleted, ct)
            ?? throw new ReassignmentNotFoundException("Deal not found.");

        var targetUser = await ReassignmentHelper.ResolveTargetUserAsync(_db, req.OwnerUserId, req.OwnerCode, ct);
        var description = string.IsNullOrWhiteSpace(req.Description) ? null : req.Description.Trim();
        var internalComments = string.IsNullOrWhiteSpace(req.InternalComments) ? null : req.InternalComments.Trim();
        var now = DateTime.UtcNow;

        var prevOwnerId = entity.OwnerUserId;
        var prevOwnerCode = entity.OwnerCode;
        var prevOwnerName = entity.DealOwner;

        DateTime? remindAtUtc = null;
        if (req.AddReminder)
        {
            remindAtUtc = ReassignmentHelper.ParseReminderUtc(req.RemindAt, req.ReminderDate, req.ReminderTime, req.ReminderTiming, now);
        }

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        entity.OwnerUserId = targetUser.Id;
        entity.OwnerCode = targetUser.OwnerCode;
        entity.DealOwner = targetUser.Name;
        entity.DealOwnerEmail = targetUser.Email;
        entity.ReassignedAt = now;
        entity.UpdatedAt = now;

        _db.DealOwnershipHistories.Add(new PgDealOwnershipHistory
        {
            DealId = entity.Id,
            FromOwnerUserId = prevOwnerId,
            FromOwnerCode = prevOwnerCode,
            ToOwnerUserId = targetUser.Id,
            ToOwnerCode = targetUser.OwnerCode,
            Description = description,
            InternalComments = internalComments,
            ReassignedBy = actor.UserId,
            ReassignedAt = now
        });

        // Synchronize deal-only quotations (strictly skip account-only quotations)
        await _db.CrmQuotations
            .Where(q => q.EntityType == "deal" && (q.EntityId == entity.Id || q.DealId == entity.Id))
            .ExecuteUpdateAsync(s => s
                .SetProperty(q => q.AccountOwner, targetUser.Name)
                .SetProperty(q => q.SelectedAccountOwner, targetUser.Name)
                .SetProperty(q => q.UpdatedAt, now), ct);

        _db.CrmActivities.Add(new PgCrmActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = "deal",
            EntityId = entity.Id,
            Tab = "system",
            Title = "Deal Reassigned",
            Notes = $"Deal owner changed from {prevOwnerName ?? "Unassigned"} to {targetUser.Name}" +
                    (string.IsNullOrWhiteSpace(description) ? "" : $" — {description}"),
            CreatedBy = actor.UserId,
            CreatedByName = actor.Name,
            CreatedByEmail = actor.Email,
            CreatedAt = now,
            UpdatedAt = now
        });

        if (req.AddReminder && remindAtUtc.HasValue)
        {
            var msg = string.IsNullOrWhiteSpace(req.Message)
                ? "Deal has been assigned to you"
                : req.Message.Trim();

            _db.CrmReminders.Add(new PgCrmReminder
            {
                Id = ObjectId.GenerateNewId().ToString(),
                EntityType = "deal",
                EntityId = entity.Id,
                Title = string.IsNullOrWhiteSpace(req.ReminderTiming)
                    ? "Deal Assignment Reminder"
                    : $"Deal Assignment Reminder ({req.ReminderTiming})",
                Description = msg,
                RemindAt = remindAtUtc.Value,
                AssignedToUserId = targetUser.Id,
                AssignedToName = targetUser.Name,
                Status = "Pending",
                CreatedBy = actor.UserId,
                CreatedByName = actor.Name,
                CreatedByEmail = actor.Email,
                CreatedAt = now,
                UpdatedAt = now
            });
        }

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return entity;
    }
}
