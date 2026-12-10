using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Reports.QueryProviders;

public class AccountsReportQueryProvider : IReportQueryProvider
{
    private readonly AppDbContext _db;
    public string ModuleType => "accounts";

    public AccountsReportQueryProvider(AppDbContext db) => _db = db;

    public async Task<ReportExecutionResult> ExecuteAsync(
        string userId,
        bool isAdmin,
        ReportPreviewRequest request,
        IReadOnlyList<string>? resolvedGroupOwnerIds,
        CancellationToken ct = default)
    {
        var columns = ReportColumnRegistry.ResolveSelectedColumns(
            ModuleType, request.ColumnSelectionMode, request.SelectedColumns);

        var query = _db.Leads.AsNoTracking().Where(x => !x.IsDeleted);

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

    private static IQueryable<PgLeadAccount> ApplyDateFilter(
        IQueryable<PgLeadAccount> q, string? dateField, DateOnly? start, DateOnly? end)
    {
        var startUtc = start.HasValue ? DateTime.SpecifyKind(start.Value.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc) : (DateTime?)null;
        var endUtc = end.HasValue ? DateTime.SpecifyKind(end.Value.AddDays(1).ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc) : (DateTime?)null;

        return (dateField ?? "createdAt").ToLowerInvariant() switch
        {
            "accountdate" => q.Where(x => (!startUtc.HasValue || (x.AccountDate != null && x.AccountDate >= startUtc)) && (!endUtc.HasValue || (x.AccountDate != null && x.AccountDate < endUtc))),
            "updatedat" => q.Where(x => (!startUtc.HasValue || x.UpdatedAt >= startUtc) && (!endUtc.HasValue || x.UpdatedAt < endUtc)),
            _ => q.Where(x => (!startUtc.HasValue || x.CreatedAt >= startUtc) && (!endUtc.HasValue || x.CreatedAt < endUtc))
        };
    }

    private static Dictionary<string, object?> ProjectRow(PgLeadAccount r, IReadOnlyList<ReportColumnDef> cols)
    {
        var dict = new Dictionary<string, object?>(cols.Count);
        foreach (var c in cols)
        {
            dict[c.Key] = c.Key switch
            {
                "accountNumber" => r.AccountNumber ?? r.AccountNo?.ToString(),
                "accountName" => r.AccountName,
                "customerName" => r.CustomerName,
                "verticalName" => r.VerticalName,
                "accountOwner" => r.AccountOwner,
                "accountOwnerEmail" => r.AccountOwnerEmail,
                "accountCategory" => r.AccountCategory,
                "accountSource" => r.AccountSource,
                "industryType" => r.IndustryType,
                "customerType" => r.CustomerType,
                "customerPriority" => r.CustomerPriority,
                "contactPerson" => r.ContactPerson,
                "designation" => r.Designation,
                "contactMobile" => r.ContactMobile,
                "secondaryPhone" => r.SecondaryPhone,
                "contactEmail" => r.ContactEmail,
                "state" => r.State,
                "city" => r.City,
                "pincode" => r.Pincode,
                "address" => r.Address,
                "consultantName" => r.ConsultantName,
                "pmcName" => r.PmcName,
                "projectName" => r.ProjectName,
                "projectType" => r.ProjectType,
                "productCategory" => r.ProductCategory,
                "inquiryRefNo" => r.InquiryRefNo,
                "inquiryRefDate" => r.InquiryRefDate,
                "customerRefNo" => r.CustomerRefNo,
                "customerRefDate" => r.CustomerRefDate,
                "gstin" => r.Gstin,
                "jobNo" => r.JobNo,
                "quotationStatus" => r.QuotationStatus,
                "orderStatus" => r.OrderStatus,
                "status" => r.Status,
                "dealValue" => r.DealValue,
                "poValue" => r.PoValue,
                "probability" => r.Probability,
                "accountDate" => r.AccountDate,
                "expectedClosureDate" => r.ExpectedClosureDate,
                "createdAt" => r.CreatedAt,
                "updatedAt" => r.UpdatedAt,
                _ => null
            };
        }
        return dict;
    }
}
