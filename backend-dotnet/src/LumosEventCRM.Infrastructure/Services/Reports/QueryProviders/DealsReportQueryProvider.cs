using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Reports.QueryProviders;

public class DealsReportQueryProvider : IReportQueryProvider
{
    private readonly AppDbContext _db;
    public string ModuleType => "deals";

    public DealsReportQueryProvider(AppDbContext db) => _db = db;

    public async Task<ReportExecutionResult> ExecuteAsync(
        string userId,
        bool isAdmin,
        ReportPreviewRequest request,
        IReadOnlyList<string>? resolvedGroupOwnerIds,
        CancellationToken ct = default)
    {
        var columns = ReportColumnRegistry.ResolveSelectedColumns(
            ModuleType, request.ColumnSelectionMode, request.SelectedColumns);

        var query = _db.Deals.AsNoTracking().Where(x => !x.IsDeleted);

        if (!isAdmin)
        {
            query = query.Where(x => x.OwnerUserId == userId || x.CreatedBy == userId);
        }

        if (request.OwnerFilters is { Count: > 0 })
        {
            var owners = request.OwnerFilters.Where(o => !string.IsNullOrWhiteSpace(o)).ToList();
            if (owners.Count > 0)
                query = query.Where(x => x.OwnerUserId != null && owners.Contains(x.OwnerUserId));
        }

        if (resolvedGroupOwnerIds != null)
        {
            query = query.Where(x => x.OwnerUserId != null && resolvedGroupOwnerIds.Contains(x.OwnerUserId));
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

    private static IQueryable<PgDeal> ApplyDateFilter(
        IQueryable<PgDeal> q, string? dateField, DateOnly? start, DateOnly? end)
    {
        var startUtc = start.HasValue ? DateTime.SpecifyKind(start.Value.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc) : (DateTime?)null;
        var endUtc = end.HasValue ? DateTime.SpecifyKind(end.Value.AddDays(1).ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc) : (DateTime?)null;

        return (dateField ?? "createdAt").ToLowerInvariant() switch
        {
            "dealdate" => q.Where(x => (!startUtc.HasValue || (x.DealDate != null && x.DealDate >= startUtc)) && (!endUtc.HasValue || (x.DealDate != null && x.DealDate < endUtc))),
            "expectedclosuredate" => q.Where(x => (!startUtc.HasValue || (x.ExpectedClosureDate != null && x.ExpectedClosureDate >= startUtc)) && (!endUtc.HasValue || (x.ExpectedClosureDate != null && x.ExpectedClosureDate < endUtc))),
            "updatedat" => q.Where(x => (!startUtc.HasValue || x.UpdatedAt >= startUtc) && (!endUtc.HasValue || x.UpdatedAt < endUtc)),
            _ => q.Where(x => (!startUtc.HasValue || x.CreatedAt >= startUtc) && (!endUtc.HasValue || x.CreatedAt < endUtc))
        };
    }

    private static Dictionary<string, object?> ProjectRow(PgDeal r, IReadOnlyList<ReportColumnDef> cols)
    {
        var dict = new Dictionary<string, object?>(cols.Count);
        foreach (var c in cols)
        {
            dict[c.Key] = c.Key switch
            {
                "dealNumber" => r.DealNumber,
                "dealName" => r.DealName,
                "linkedAccountName" => r.LinkedAccountName ?? r.CustomerName,
                "customerName" => r.CustomerName,
                "dealOwner" => r.DealOwner,
                "projectName" => r.ProjectName,
                "dealType" => r.DealType,
                "productCategory" => r.ProductCategory,
                "consultantName" => r.ConsultantName,
                "pmcName" => r.PmcName,
                "state" => r.State,
                "city" => r.City,
                "contactPerson" => r.ContactPerson,
                "contactMobile" => r.ContactMobile,
                "contactEmail" => r.ContactEmail,
                "gstin" => r.Gstin,
                "jobNo" => r.JobNo,
                "quotationStatus" => r.QuotationStatus,
                "orderStatus" => r.OrderStatus,
                "poNumber" => r.PoNumber,
                "status" => r.Status,
                "dealValue" => r.DealValue,
                "poValue" => r.PoValue,
                "probability" => r.Probability,
                "dealDate" => r.DealDate,
                "expectedClosureDate" => r.ExpectedClosureDate,
                "poDate" => r.PoDate,
                "createdAt" => r.CreatedAt,
                "updatedAt" => r.UpdatedAt,
                _ => null
            };
        }
        return dict;
    }
}
