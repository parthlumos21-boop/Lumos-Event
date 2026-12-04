using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public record QuotationListRequest(
    string? Search,
    string? Status,
    string? SortBy,
    string? SortDir,
    int Page = 1,
    int Limit = 20
);

public record QuotationListItemDto(
    string Id,
    string? OldQuotationNo,
    string QuotationNumber,
    string? QuoteNumber,
    string? QuotationOwner,
    DateTime QuotationDate,
    decimal Amount,
    string Currency,
    string Status,
    string? CompanyName,
    string? ProjectName,
    string? ContactPerson,
    DateTime? ValidUntil,
    string RevisionCode,
    int RevisionNo,
    string QuotationContext,
    string EntityId
);

public record PagedQuotationListDto(
    IReadOnlyList<QuotationListItemDto> Items,
    int Total,
    int Page,
    int Limit,
    int TotalPages
);

public record RevisionHistoryRowDto(
    string Id,
    string QuotationId,
    int RevisionNo,
    string RevisionCode,
    string QuotationNumber,
    string? OwnerName,
    DateTime QuotationDate,
    string? CompanyName,
    string? ProjectName,
    string Status,
    decimal Amount,
    IReadOnlyDictionary<string, decimal> RevisionAmounts,
    string? RevisionReason,
    string? CreatedByName
);

public record ContextRevisionHistoryResponse(
    string QuotationId,
    string QuotationContext,
    string? CompanyName,
    string? ProjectName,
    string QuotationNumber,
    string CurrentRevisionCode,
    string CurrentStatus,
    string Currency,
    IReadOnlyList<RevisionHistoryRowDto> Revisions
);

public interface IAccountQuotationQueryService
{
    Task<PagedQuotationListDto> ListAsync(QuotationListRequest req, string actorId, bool isAdmin, CancellationToken ct = default);
}

public interface IDealQuotationQueryService
{
    Task<PagedQuotationListDto> ListAsync(QuotationListRequest req, string actorId, bool isAdmin, CancellationToken ct = default);
}

public interface IAccountRevisionService
{
    Task<ContextRevisionHistoryResponse?> GetHistoryAsync(string quotationId, string actorId, bool isAdmin, CancellationToken ct = default);
}

public interface IDealRevisionService
{
    Task<ContextRevisionHistoryResponse?> GetHistoryAsync(string quotationId, string actorId, bool isAdmin, CancellationToken ct = default);
}

internal static class QuotationQueryShared
{
    public static async Task<PagedQuotationListDto> QueryByContextAsync(
        AppDbContext db,
        string context,
        QuotationListRequest req,
        string actorId,
        bool isAdmin,
        CancellationToken ct)
    {
        var page = Math.Max(1, req.Page);
        var limit = Math.Clamp(req.Limit, 1, 100);

        IQueryable<PgCrmQuotation> query = db.CrmQuotations.AsNoTracking()
            .Where(x => x.QuotationContext == context)
            .Where(x =>
                (x.Status == "Approved" || x.QuotationStatus == "Approved")
                ? !db.CrmQuotations.Any(newer =>
                    newer.QuotationContext == context &&
                    (newer.ParentQuotationId ?? newer.Id) == (x.ParentQuotationId ?? x.Id) &&
                    (newer.Status == "Approved" || newer.QuotationStatus == "Approved") &&
                    (newer.RevisionNo > x.RevisionNo ||
                     (newer.RevisionNo == x.RevisionNo && newer.CreatedAt > x.CreatedAt)))
                : (!db.CrmQuotations.Any(approved =>
                    approved.QuotationContext == context &&
                    (approved.ParentQuotationId ?? approved.Id) == (x.ParentQuotationId ?? x.Id) &&
                    (approved.Status == "Approved" || approved.QuotationStatus == "Approved")) &&
                   !db.CrmQuotations.Any(newer =>
                    newer.QuotationContext == context &&
                    (newer.ParentQuotationId ?? newer.Id) == (x.ParentQuotationId ?? x.Id) &&
                    (newer.RevisionNo > x.RevisionNo ||
                     (newer.RevisionNo == x.RevisionNo && newer.CreatedAt > x.CreatedAt)))));

        if (!isAdmin)
        {
            if (context == "account")
            {
                var ownedLeadIds = db.Leads.AsNoTracking()
                    .Where(l => !l.IsDeleted && (l.OwnerUserId == actorId || l.CreatedBy == actorId))
                    .Select(l => l.Id);
                query = query.Where(x => x.CreatedBy == actorId || ownedLeadIds.Contains(x.EntityId));
            }
            else
            {
                var ownedDealIds = db.Deals.AsNoTracking()
                    .Where(d => d.OwnerUserId == actorId || d.CreatedBy == actorId)
                    .Select(d => d.Id);
                query = query.Where(x => x.CreatedBy == actorId || (x.DealId != null && ownedDealIds.Contains(x.DealId)) || ownedDealIds.Contains(x.EntityId));
            }
        }

        if (!string.IsNullOrWhiteSpace(req.Status))
        {
            var st = req.Status.Trim().ToLower();
            query = query.Where(x => x.Status.ToLower() == st || x.QuotationStatus.ToLower() == st);
        }

        if (!string.IsNullOrWhiteSpace(req.Search))
        {
            var s = req.Search.Trim().ToLower();
            query = query.Where(x =>
                x.QuotationNumber.ToLower().Contains(s) ||
                (x.QuoteNumber != null && x.QuoteNumber.ToLower().Contains(s)) ||
                (x.CustomerName != null && x.CustomerName.ToLower().Contains(s)) ||
                (x.ProjectName != null && x.ProjectName.ToLower().Contains(s)) ||
                (x.AccountOwner != null && x.AccountOwner.ToLower().Contains(s)));
        }

        var total = await query.CountAsync(ct);
        var totalPages = Math.Max(1, (int)Math.Ceiling(total / (double)limit));

        var desc = !string.Equals(req.SortDir, "asc", StringComparison.OrdinalIgnoreCase);
        query = (req.SortBy?.ToLowerInvariant()) switch
        {
            "quotationnumber" => desc ? query.OrderByDescending(x => x.QuotationNumber) : query.OrderBy(x => x.QuotationNumber),
            "amount" => desc ? query.OrderByDescending(x => x.TotalAmount) : query.OrderBy(x => x.TotalAmount),
            "companyname" => desc ? query.OrderByDescending(x => x.CustomerName) : query.OrderBy(x => x.CustomerName),
            "status" => desc ? query.OrderByDescending(x => x.Status) : query.OrderBy(x => x.Status),
            _ => desc ? query.OrderByDescending(x => x.CreatedAt) : query.OrderBy(x => x.CreatedAt)
        };

        var rows = await query
            .Skip((page - 1) * limit)
            .Take(limit)
            .Select(x => new QuotationListItemDto(
                x.Id,
                null,
                x.QuotationNumber,
                x.QuoteNumber,
                x.AccountOwner ?? x.CreatedByName,
                x.CreatedAt,
                (decimal)x.TotalAmount,
                x.Currency,
                x.Status,
                x.CustomerName,
                x.ProjectName,
                x.CreatedByName,
                x.ValidUntil,
                x.RevisionCode,
                x.RevisionNo,
                x.QuotationContext,
                x.EntityId
            ))
            .ToListAsync(ct);

        return new PagedQuotationListDto(rows, total, page, limit, totalPages);
    }

    public static async Task<ContextRevisionHistoryResponse?> GetRevisionHistoryByContextAsync(
        AppDbContext db,
        string context,
        string quotationId,
        string actorId,
        bool isAdmin,
        CancellationToken ct)
    {
        var q = await db.CrmQuotations.AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == quotationId && x.QuotationContext == context, ct);
        if (q is null) return null;

        if (!isAdmin && q.CreatedBy != actorId)
        {
            var hasAccess = context == "account"
                ? await db.Leads.AsNoTracking().AnyAsync(l => l.Id == q.EntityId && !l.IsDeleted && (l.OwnerUserId == actorId || l.CreatedBy == actorId), ct)
                : await db.Deals.AsNoTracking().AnyAsync(d => d.Id == (q.DealId ?? q.EntityId) && (d.OwnerUserId == actorId || d.CreatedBy == actorId), ct);
            if (!hasAccess)
                throw new UnauthorizedAccessException("You do not have access to this quotation's revision history.");
        }

        var parentId = q.ParentQuotationId ?? q.Id;

        var allRevisions = await db.QuotationRevisions.AsNoTracking()
            .Where(x => x.ParentQuotationId == parentId && x.QuotationContext == context)
            .OrderBy(x => x.RevisionNo)
            .ToListAsync(ct);

        var approvedOnly = allRevisions
            .Where(r => string.Equals(r.Status, "Approved", StringComparison.OrdinalIgnoreCase))
            .ToList();
        var revisions = approvedOnly.Count > 0 ? approvedOnly : allRevisions;

        var amounts = (await db.QuotationRevisionAmounts.AsNoTracking()
            .Where(x => x.ParentQuotationId == parentId && x.QuotationContext == context)
            .ToListAsync(ct))
            .ToDictionary(x => x.RevisionCode, x => x.Amount);

        var rows = revisions.Select(r => new RevisionHistoryRowDto(
            r.Id,
            r.QuotationId,
            r.RevisionNo,
            r.RevisionCode,
            r.QuotationNumber,
            r.OwnerName ?? q.AccountOwner,
            r.CreatedAt,
            q.CustomerName,
            q.ProjectName,
            r.Status,
            r.TotalAmount,
            amounts,
            r.RevisionReason,
            r.CreatedByName ?? q.CreatedByName
        )).ToList();

        var latest = revisions.LastOrDefault();
        return new ContextRevisionHistoryResponse(
            QuotationId: parentId,
            QuotationContext: context,
            CompanyName: q.CustomerName,
            ProjectName: q.ProjectName,
            QuotationNumber: latest?.QuotationNumber ?? q.QuotationNumber,
            CurrentRevisionCode: latest?.RevisionCode ?? q.RevisionCode,
            CurrentStatus: latest?.Status ?? q.Status,
            Currency: q.Currency,
            Revisions: rows
        );
    }
}

public class AccountQuotationQueryService : IAccountQuotationQueryService
{
    private readonly AppDbContext _db;
    public AccountQuotationQueryService(AppDbContext db) => _db = db;
    public Task<PagedQuotationListDto> ListAsync(QuotationListRequest req, string actorId, bool isAdmin, CancellationToken ct = default)
        => QuotationQueryShared.QueryByContextAsync(_db, "account", req, actorId, isAdmin, ct);
}

public class DealQuotationQueryService : IDealQuotationQueryService
{
    private readonly AppDbContext _db;
    public DealQuotationQueryService(AppDbContext db) => _db = db;
    public Task<PagedQuotationListDto> ListAsync(QuotationListRequest req, string actorId, bool isAdmin, CancellationToken ct = default)
        => QuotationQueryShared.QueryByContextAsync(_db, "deal", req, actorId, isAdmin, ct);
}

public class AccountRevisionService : IAccountRevisionService
{
    private readonly AppDbContext _db;
    public AccountRevisionService(AppDbContext db) => _db = db;
    public Task<ContextRevisionHistoryResponse?> GetHistoryAsync(string quotationId, string actorId, bool isAdmin, CancellationToken ct = default)
        => QuotationQueryShared.GetRevisionHistoryByContextAsync(_db, "account", quotationId, actorId, isAdmin, ct);
}

public class DealRevisionService : IDealRevisionService
{
    private readonly AppDbContext _db;
    public DealRevisionService(AppDbContext db) => _db = db;
    public Task<ContextRevisionHistoryResponse?> GetHistoryAsync(string quotationId, string actorId, bool isAdmin, CancellationToken ct = default)
        => QuotationQueryShared.GetRevisionHistoryByContextAsync(_db, "deal", quotationId, actorId, isAdmin, ct);
}
