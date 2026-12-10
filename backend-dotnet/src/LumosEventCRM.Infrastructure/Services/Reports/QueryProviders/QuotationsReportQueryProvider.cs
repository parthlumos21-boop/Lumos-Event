using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Reports.QueryProviders;

public class QuotationsReportQueryProvider : IReportQueryProvider
{
    private readonly AppDbContext _db;
    public string ModuleType => "quotations";

    public QuotationsReportQueryProvider(AppDbContext db) => _db = db;

    public async Task<ReportExecutionResult> ExecuteAsync(
        string userId,
        bool isAdmin,
        ReportPreviewRequest request,
        IReadOnlyList<string>? resolvedGroupOwnerIds,
        CancellationToken ct = default)
    {
        var columns = ReportColumnRegistry.ResolveSelectedColumns(
            ModuleType, request.ColumnSelectionMode, request.SelectedColumns);

        var query = _db.CrmQuotations.AsNoTracking();

        if (!isAdmin)
        {
            query = query.Where(x => x.CreatedBy == userId);
        }

        if (request.OwnerFilters is { Count: > 0 })
        {
            var owners = request.OwnerFilters.Where(o => !string.IsNullOrWhiteSpace(o)).ToList();
            if (owners.Count > 0)
                query = query.Where(x => x.CreatedBy != null && owners.Contains(x.CreatedBy));
        }

        if (resolvedGroupOwnerIds != null)
        {
            query = query.Where(x => x.CreatedBy != null && resolvedGroupOwnerIds.Contains(x.CreatedBy));
        }

        query = ApplyDateFilter(query, request.DateField, request.StartDate, request.EndDate);

        var total = await query.CountAsync(ct);
        var page = Math.Max(1, request.Page);
        var pageSize = Math.Clamp(request.PageSize, 1, 5000);

        var rows = await query
            .OrderByDescending(x => x.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        var mapped = rows.Select(r => ProjectRow(r, columns)).ToList();
        return new ReportExecutionResult(columns, mapped, total, page, pageSize);
    }

    private static IQueryable<PgCrmQuotation> ApplyDateFilter(
        IQueryable<PgCrmQuotation> q, string? dateField, DateOnly? start, DateOnly? end)
    {
        var startUtc = start.HasValue ? DateTime.SpecifyKind(start.Value.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc) : (DateTime?)null;
        var endUtc = end.HasValue ? DateTime.SpecifyKind(end.Value.AddDays(1).ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc) : (DateTime?)null;

        return (dateField ?? "createdAt").ToLowerInvariant() switch
        {
            "validuntil" => q.Where(x => (!startUtc.HasValue || (x.ValidUntil != null && x.ValidUntil >= startUtc)) && (!endUtc.HasValue || (x.ValidUntil != null && x.ValidUntil < endUtc))),
            "updatedat" => q.Where(x => (!startUtc.HasValue || x.UpdatedAt >= startUtc) && (!endUtc.HasValue || x.UpdatedAt < endUtc)),
            _ => q.Where(x => (!startUtc.HasValue || x.CreatedAt >= startUtc) && (!endUtc.HasValue || x.CreatedAt < endUtc))
        };
    }

    private static Dictionary<string, object?> ProjectRow(PgCrmQuotation r, IReadOnlyList<ReportColumnDef> cols)
    {
        var dict = new Dictionary<string, object?>(cols.Count);
        foreach (var c in cols)
        {
            dict[c.Key] = c.Key switch
            {
                "quotationNumber" => r.QuotationNumber,
                "customerName" => r.CustomerName,
                "projectName" => r.ProjectName,
                "accountOwner" => r.AccountOwner ?? r.SelectedAccountOwner ?? r.CreatedByName,
                "revisionCode" => r.RevisionCode,
                "quotationStatus" => r.QuotationStatus,
                "status" => r.Status,
                "subTotal" => r.SubTotal,
                "taxAmount" => r.TaxAmount,
                "totalAmount" => r.TotalAmount,
                "validUntil" => r.ValidUntil,
                "createdAt" => r.CreatedAt,
                "updatedAt" => r.UpdatedAt,
                _ => null
            };
        }
        return dict;
    }
}
