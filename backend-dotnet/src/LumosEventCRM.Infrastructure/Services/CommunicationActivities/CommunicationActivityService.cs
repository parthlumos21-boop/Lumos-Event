using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.CommunicationActivities;

public sealed record CommunicationActivityDto(
    string Id,
    string? ParentActivityId,
    string ThreadOwnerUserId,
    string ThreadOwnerName,
    string CreatedByUserId,
    string CreatedByName,
    string RelatedEntityType,
    string RelatedEntityId,
    string RelatedEntityName,
    string Category,
    string Content,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    int ReplyCount);

public sealed record PagedCommunicationActivitiesResult(
    IReadOnlyList<CommunicationActivityDto> Items,
    string? NextCursor,
    bool HasMore);

public sealed record CommunicationThreadDto(
    CommunicationActivityDto Root,
    IReadOnlyList<CommunicationActivityDto> Replies);

public sealed record CreateCommunicationActivityRequest(
    string RelatedEntityType,
    string RelatedEntityId,
    string Category,
    string Content);

public sealed record CreateCommunicationReplyRequest(string Content);

public interface ICommunicationActivityService
{
    Task<PagedCommunicationActivitiesResult> ListAsync(
        string userId,
        bool isAdmin,
        string? search,
        string? category,
        string? entityType,
        string? employeeId,
        DateTime? fromDate,
        DateTime? toDate,
        DateTime? cursor,
        int limit,
        CancellationToken ct = default);

    Task<CommunicationActivityDto?> GetByIdAsync(
        string id,
        string userId,
        bool isAdmin,
        CancellationToken ct = default);

    Task<CommunicationThreadDto?> GetThreadAsync(
        string id,
        string userId,
        bool isAdmin,
        CancellationToken ct = default);

    Task<(CommunicationActivityDto? Item, string? Error)> CreateAsync(
        string userId,
        CreateCommunicationActivityRequest request,
        CancellationToken ct = default);

    Task<(CommunicationActivityDto? Item, string? Error, int StatusCode)> ReplyAsync(
        string rootId,
        string userId,
        bool isAdmin,
        CreateCommunicationReplyRequest request,
        CancellationToken ct = default);

    Task<(bool Success, int StatusCode)> DeleteAsync(
        string id,
        string userId,
        bool isAdmin,
        CancellationToken ct = default);
}

public class CommunicationActivityService : ICommunicationActivityService
{
    private static readonly HashSet<string> AllowedCategories = new(StringComparer.OrdinalIgnoreCase)
    {
        "call-log",
        "general",
        "feedback",
        "demo"
    };

    private static readonly HashSet<string> AllowedEntityTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "account",
        "deal"
    };

    private readonly AppDbContext _db;

    public CommunicationActivityService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<PagedCommunicationActivitiesResult> ListAsync(
        string userId,
        bool isAdmin,
        string? search,
        string? category,
        string? entityType,
        string? employeeId,
        DateTime? fromDate,
        DateTime? toDate,
        DateTime? cursor,
        int limit,
        CancellationToken ct = default)
    {
        var pageSize = Math.Clamp(limit, 1, 50);

        var query = _db.Remarks.AsNoTracking();

        if (!isAdmin)
        {
            query = query.Where(r => r.CreatedBy == userId);
        }
        else if (!string.IsNullOrWhiteSpace(employeeId))
        {
            var emp = employeeId.Trim();
            query = query.Where(r => r.CreatedBy == emp);
        }

        if (!string.IsNullOrWhiteSpace(category) && AllowedCategories.Contains(category.Trim()))
        {
            var cat = category.Trim().ToLowerInvariant();
            query = query.Where(r => r.Category.ToLower() == cat);
        }

        if (!string.IsNullOrWhiteSpace(entityType) && AllowedEntityTypes.Contains(entityType.Trim()))
        {
            var et = entityType.Trim().ToLowerInvariant();
            query = query.Where(r => r.RelatedEntityType.ToLower() == et);
        }

        if (fromDate.HasValue)
        {
            var fromUtc = DateTime.SpecifyKind(fromDate.Value.Date, DateTimeKind.Utc);
            query = query.Where(r => r.CreatedAt >= fromUtc);
        }

        if (toDate.HasValue)
        {
            var toUtc = DateTime.SpecifyKind(toDate.Value.Date.AddDays(1), DateTimeKind.Utc);
            query = query.Where(r => r.CreatedAt < toUtc);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(r => r.Content.ToLower().Contains(term));
        }

        if (cursor.HasValue)
        {
            var cursorUtc = DateTime.SpecifyKind(cursor.Value, DateTimeKind.Utc);
            query = query.Where(r => r.CreatedAt < cursorUtc);
        }

        var rows = await query
            .OrderByDescending(r => r.CreatedAt)
            .Take(pageSize + 1)
            .ToListAsync(ct);

        var hasMore = rows.Count > pageSize;
        if (hasMore) rows = rows.Take(pageSize).ToList();

        var dtos = await MapDtosAsync(rows, ct);
        var nextCursor = hasMore && dtos.Count > 0 ? dtos[^1].CreatedAt.ToString("O") : null;

        return new PagedCommunicationActivitiesResult(dtos, nextCursor, hasMore);
    }

    public async Task<CommunicationActivityDto?> GetByIdAsync(
        string id,
        string userId,
        bool isAdmin,
        CancellationToken ct = default)
    {
        var item = await _db.Remarks
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id, ct);

        if (item == null) return null;
        if (!isAdmin && item.CreatedBy != userId) return null;

        var dtos = await MapDtosAsync(new[] { item }, ct);
        return dtos.FirstOrDefault();
    }

    public async Task<CommunicationThreadDto?> GetThreadAsync(
        string id,
        string userId,
        bool isAdmin,
        CancellationToken ct = default)
    {
        var root = await _db.Remarks
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == id, ct);

        if (root == null) return null;
        if (!isAdmin && root.CreatedBy != userId) return null;

        var dtos = await MapDtosAsync(new[] { root }, ct);
        return new CommunicationThreadDto(dtos[0], Array.Empty<CommunicationActivityDto>());
    }

    public async Task<(CommunicationActivityDto? Item, string? Error)> CreateAsync(
        string userId,
        CreateCommunicationActivityRequest request,
        CancellationToken ct = default)
    {
        var category = (request.Category ?? string.Empty).Trim().ToLowerInvariant();
        if (!AllowedCategories.Contains(category))
        {
            return (null, "Invalid category. Allowed: call-log, general, feedback, demo.");
        }

        var entityType = (request.RelatedEntityType ?? string.Empty).Trim().ToLowerInvariant();
        if (!AllowedEntityTypes.Contains(entityType))
        {
            return (null, "Invalid relatedEntityType. Allowed: account, deal.");
        }

        var content = (request.Content ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(content))
        {
            return (null, "Content is required.");
        }

        var entityId = (request.RelatedEntityId ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(entityId))
        {
            return (null, "RelatedEntityId is required.");
        }

        var now = DateTime.UtcNow;
        var entity = new PgRemark
        {
            Id = Guid.NewGuid().ToString("N"),
            AccountId = entityType == "account" ? entityId : null,
            DealId = entityType == "deal" ? entityId : null,
            RelatedEntityType = entityType,
            RelatedEntityId = entityId,
            Category = category,
            Content = content,
            CreatedBy = userId,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Remarks.Add(entity);
        await _db.SaveChangesAsync(ct);

        var dtos = await MapDtosAsync(new[] { entity }, ct);
        return (dtos[0], null);
    }

    public async Task<(CommunicationActivityDto? Item, string? Error, int StatusCode)> ReplyAsync(
        string rootId,
        string userId,
        bool isAdmin,
        CreateCommunicationReplyRequest request,
        CancellationToken ct = default)
    {
        var content = (request.Content ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(content))
        {
            return (null, "Reply content is required.", 400);
        }

        var root = await _db.Remarks
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Id == rootId, ct);

        if (root == null)
        {
            return (null, "Communication thread not found.", 404);
        }

        if (!isAdmin && root.CreatedBy != userId)
        {
            return (null, "Forbidden.", 403);
        }

        var now = DateTime.UtcNow;
        var reply = new PgRemark
        {
            Id = Guid.NewGuid().ToString("N"),
            AccountId = root.AccountId,
            DealId = root.DealId,
            RelatedEntityType = root.RelatedEntityType,
            RelatedEntityId = root.RelatedEntityId,
            Category = root.Category,
            Content = content,
            CreatedBy = userId,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Remarks.Add(reply);
        await _db.SaveChangesAsync(ct);

        var dtos = await MapDtosAsync(new[] { reply }, ct);
        return (dtos[0], null, 201);
    }

    public async Task<(bool Success, int StatusCode)> DeleteAsync(
        string id,
        string userId,
        bool isAdmin,
        CancellationToken ct = default)
    {
        var item = await _db.Remarks.FirstOrDefaultAsync(r => r.Id == id, ct);
        if (item == null) return (false, 404);
        if (!isAdmin && item.CreatedBy != userId) return (false, 403);

        _db.Remarks.Remove(item);
        await _db.SaveChangesAsync(ct);
        return (true, 200);
    }

    private async Task<List<CommunicationActivityDto>> MapDtosAsync(
        IReadOnlyList<PgRemark> rows,
        CancellationToken ct)
    {
        if (rows.Count == 0) return new List<CommunicationActivityDto>();

        var userIds = rows
            .Select(r => r.CreatedBy)
            .Where(id => !string.IsNullOrWhiteSpace(id))
            .Distinct()
            .ToList();

        var userNames = userIds.Count == 0
            ? new Dictionary<string, string>()
            : await _db.Users
                .AsNoTracking()
                .Where(u => userIds.Contains(u.Id))
                .ToDictionaryAsync(u => u.Id, u => u.Name ?? u.Email ?? "User", ct);

        var accountIds = rows
            .Where(r => r.RelatedEntityType == "account" && !string.IsNullOrWhiteSpace(r.RelatedEntityId))
            .Select(r => r.RelatedEntityId)
            .Distinct()
            .ToList();

        var dealIds = rows
            .Where(r => r.RelatedEntityType == "deal" && !string.IsNullOrWhiteSpace(r.RelatedEntityId))
            .Select(r => r.RelatedEntityId)
            .Distinct()
            .ToList();

        var accountNames = accountIds.Count == 0
            ? new Dictionary<string, string>()
            : await _db.Leads
                .AsNoTracking()
                .Where(a => accountIds.Contains(a.Id))
                .ToDictionaryAsync(a => a.Id, a => a.AccountName ?? "Account", ct);

        var dealNames = dealIds.Count == 0
            ? new Dictionary<string, string>()
            : await _db.Deals
                .AsNoTracking()
                .Where(d => dealIds.Contains(d.Id))
                .ToDictionaryAsync(d => d.Id, d => d.DealName ?? "Deal", ct);

        return rows.Select(r =>
        {
            var ownerName = userNames.TryGetValue(r.CreatedBy, out var on) ? on : "User";
            var entityName = r.RelatedEntityType == "deal"
                ? (dealNames.TryGetValue(r.RelatedEntityId, out var dn) ? dn : r.RelatedEntityId)
                : (accountNames.TryGetValue(r.RelatedEntityId, out var an) ? an : r.RelatedEntityId);

            return new CommunicationActivityDto(
                r.Id,
                null,
                r.CreatedBy,
                ownerName,
                r.CreatedBy,
                ownerName,
                r.RelatedEntityType,
                r.RelatedEntityId,
                entityName,
                r.Category,
                r.Content,
                r.CreatedAt,
                r.UpdatedAt,
                0);
        }).ToList();
    }
}
