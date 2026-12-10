using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Reports;

public interface IAllModulesReportService
{
    Task<ReportExecutionResult> ExecuteAsync(
        string userId,
        bool isAdmin,
        ReportPreviewRequest request,
        IReadOnlyList<string>? resolvedGroupOwnerIds,
        CancellationToken ct = default);
}

public class AllModulesReportService : IAllModulesReportService
{
    private readonly AppDbContext _db;

    public AllModulesReportService(AppDbContext db) => _db = db;

    public async Task<ReportExecutionResult> ExecuteAsync(
        string userId,
        bool isAdmin,
        ReportPreviewRequest request,
        IReadOnlyList<string>? resolvedGroupOwnerIds,
        CancellationToken ct = default)
    {
        var columns = ReportColumnRegistry.ResolveSelectedColumns(
            "all", request.ColumnSelectionMode, request.SelectedColumns);

        var startUtc = request.StartDate.HasValue
            ? DateTime.SpecifyKind(request.StartDate.Value.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc)
            : (DateTime?)null;
        var endUtc = request.EndDate.HasValue
            ? DateTime.SpecifyKind(request.EndDate.Value.AddDays(1).ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc)
            : (DateTime?)null;

        var owners = request.OwnerFilters?.Where(o => !string.IsNullOrWhiteSpace(o)).ToList() ?? new List<string>();

        // 1. Accounts + Account-wise Quotations
        var accQ = _db.Leads.AsNoTracking().Where(x => !x.IsDeleted);
        if (!isAdmin) accQ = accQ.Where(x => x.OwnerUserId == userId || x.CreatedBy == userId);
        if (owners.Count > 0) accQ = accQ.Where(x => x.OwnerUserId != null && owners.Contains(x.OwnerUserId));
        if (resolvedGroupOwnerIds != null) accQ = accQ.Where(x => x.OwnerUserId != null && resolvedGroupOwnerIds.Contains(x.OwnerUserId));
        if (startUtc.HasValue) accQ = accQ.Where(x => x.CreatedAt >= startUtc);
        if (endUtc.HasValue) accQ = accQ.Where(x => x.CreatedAt < endUtc);

        var accounts = await accQ.OrderByDescending(x => x.CreatedAt).Take(200).ToListAsync(ct);
        var accIds = accounts.Select(a => a.Id).ToList();

        var accQuotes = accIds.Count == 0
            ? new List<PgCrmQuotation>()
            : await _db.CrmQuotations.AsNoTracking()
                .Where(q => q.EntityType == "account" && (accIds.Contains(q.EntityId) || (q.CustomerId != null && accIds.Contains(q.CustomerId))))
                .OrderByDescending(q => q.CreatedAt)
                .ToListAsync(ct);

        var accRows = new List<Dictionary<string, object?>>();
        foreach (var a in accounts)
        {
            var linked = accQuotes.Where(q => q.EntityId == a.Id || q.CustomerId == a.Id).ToList();
            if (linked.Count == 0)
            {
                accRows.Add(ProjectCombinedRow(columns, a, null, null));
            }
            else
            {
                foreach (var q in linked)
                    accRows.Add(ProjectCombinedRow(columns, a, null, q));
            }
        }

        // 2. Deals + Deal-wise Quotations
        var dealQ = _db.Deals.AsNoTracking().Where(x => !x.IsDeleted);
        if (!isAdmin) dealQ = dealQ.Where(x => x.OwnerUserId == userId || x.CreatedBy == userId);
        if (owners.Count > 0) dealQ = dealQ.Where(x => x.OwnerUserId != null && owners.Contains(x.OwnerUserId));
        if (resolvedGroupOwnerIds != null) dealQ = dealQ.Where(x => x.OwnerUserId != null && resolvedGroupOwnerIds.Contains(x.OwnerUserId));
        if (startUtc.HasValue) dealQ = dealQ.Where(x => x.CreatedAt >= startUtc);
        if (endUtc.HasValue) dealQ = dealQ.Where(x => x.CreatedAt < endUtc);

        var deals = await dealQ.OrderByDescending(x => x.CreatedAt).Take(200).ToListAsync(ct);
        var dealIds = deals.Select(d => d.Id).ToList();

        var dealQuotes = dealIds.Count == 0
            ? new List<PgCrmQuotation>()
            : await _db.CrmQuotations.AsNoTracking()
                .Where(q => q.DealId != null && dealIds.Contains(q.DealId))
                .OrderByDescending(q => q.CreatedAt)
                .ToListAsync(ct);

        var dealRows = new List<Dictionary<string, object?>>();
        foreach (var d in deals)
        {
            var linked = dealQuotes.Where(q => q.DealId == d.Id).ToList();
            if (linked.Count == 0)
            {
                dealRows.Add(ProjectCombinedRow(columns, null, d, null));
            }
            else
            {
                foreach (var q in linked)
                    dealRows.Add(ProjectCombinedRow(columns, null, d, q));
            }
        }

        // 3. Quotations (Account-wise & Deal-wise)
        var quoteQ = _db.CrmQuotations.AsNoTracking();
        if (!isAdmin) quoteQ = quoteQ.Where(q => q.CreatedBy == userId);
        if (owners.Count > 0) quoteQ = quoteQ.Where(q => q.CreatedBy != null && owners.Contains(q.CreatedBy));
        if (resolvedGroupOwnerIds != null) quoteQ = quoteQ.Where(q => q.CreatedBy != null && resolvedGroupOwnerIds.Contains(q.CreatedBy));
        if (startUtc.HasValue) quoteQ = quoteQ.Where(q => q.CreatedAt >= startUtc);
        if (endUtc.HasValue) quoteQ = quoteQ.Where(q => q.CreatedAt < endUtc);

        var quotes = await quoteQ.OrderByDescending(q => q.CreatedAt).Take(200).ToListAsync(ct);
        var quoteRows = quotes.Select(q => ProjectCombinedRow(columns, null, null, q)).ToList();

        var sections = new List<ReportSectionResult>
        {
            new("1. Accounts & Account-wise Quotations", accRows, accRows.Count),
            new("2. Deals & Deal-wise Quotations", dealRows, dealRows.Count),
            new("3. Quotations", quoteRows, quoteRows.Count)
        };

        var total = accRows.Count + dealRows.Count + quoteRows.Count;
        var page = Math.Max(1, request.Page);
        var pageSize = Math.Clamp(request.PageSize, 1, 5000);

        return new ReportExecutionResult(columns, accRows.Take(pageSize).ToList(), total, page, pageSize, sections);
    }

    private static Dictionary<string, object?> ProjectCombinedRow(
        IReadOnlyList<ReportColumnDef> cols,
        PgLeadAccount? a,
        PgDeal? d,
        PgCrmQuotation? q)
    {
        var dict = new Dictionary<string, object?>(cols.Count);
        foreach (var c in cols)
        {
            var rawKey = c.Key.Contains('.') ? c.Key.Split('.', 2)[1] : c.Key;
            object? val = null;

            if (c.Module == "accounts" && a != null)
            {
                val = rawKey switch
                {
                    "accountNumber" => a.AccountNumber ?? a.AccountNo?.ToString(),
                    "accountName" => a.AccountName,
                    "customerName" => a.CustomerName,
                    "verticalName" => a.VerticalName,
                    "accountOwner" => a.AccountOwner,
                    "accountOwnerEmail" => a.AccountOwnerEmail,
                    "accountCategory" => a.AccountCategory,
                    "accountSource" => a.AccountSource,
                    "industryType" => a.IndustryType,
                    "customerType" => a.CustomerType,
                    "customerPriority" => a.CustomerPriority,
                    "contactPerson" => a.ContactPerson,
                    "designation" => a.Designation,
                    "contactMobile" => a.ContactMobile,
                    "secondaryPhone" => a.SecondaryPhone,
                    "contactEmail" => a.ContactEmail,
                    "state" => a.State,
                    "city" => a.City,
                    "pincode" => a.Pincode,
                    "address" => a.Address,
                    "consultantName" => a.ConsultantName,
                    "pmcName" => a.PmcName,
                    "projectName" => a.ProjectName,
                    "projectType" => a.ProjectType,
                    "productCategory" => a.ProductCategory,
                    "inquiryRefNo" => a.InquiryRefNo,
                    "inquiryRefDate" => a.InquiryRefDate,
                    "customerRefNo" => a.CustomerRefNo,
                    "customerRefDate" => a.CustomerRefDate,
                    "gstin" => a.Gstin,
                    "jobNo" => a.JobNo,
                    "quotationStatus" => a.QuotationStatus,
                    "orderStatus" => a.OrderStatus,
                    "status" => a.Status,
                    "dealValue" => a.DealValue,
                    "poValue" => a.PoValue,
                    "probability" => a.Probability,
                    "accountDate" => a.AccountDate,
                    "expectedClosureDate" => a.ExpectedClosureDate,
                    "createdAt" => a.CreatedAt,
                    "updatedAt" => a.UpdatedAt,
                    _ => null
                };
            }
            else if (c.Module == "deals" && d != null)
            {
                val = rawKey switch
                {
                    "dealNumber" => d.DealNumber,
                    "dealName" => d.DealName,
                    "linkedAccountName" => d.LinkedAccountName ?? d.CustomerName,
                    "customerName" => d.CustomerName,
                    "dealOwner" => d.DealOwner,
                    "projectName" => d.ProjectName,
                    "dealType" => d.DealType,
                    "productCategory" => d.ProductCategory,
                    "consultantName" => d.ConsultantName,
                    "pmcName" => d.PmcName,
                    "state" => d.State,
                    "city" => d.City,
                    "contactPerson" => d.ContactPerson,
                    "contactMobile" => d.ContactMobile,
                    "contactEmail" => d.ContactEmail,
                    "gstin" => d.Gstin,
                    "jobNo" => d.JobNo,
                    "quotationStatus" => d.QuotationStatus,
                    "orderStatus" => d.OrderStatus,
                    "poNumber" => d.PoNumber,
                    "status" => d.Status,
                    "dealValue" => d.DealValue,
                    "poValue" => d.PoValue,
                    "probability" => d.Probability,
                    "dealDate" => d.DealDate,
                    "expectedClosureDate" => d.ExpectedClosureDate,
                    "poDate" => d.PoDate,
                    "createdAt" => d.CreatedAt,
                    "updatedAt" => d.UpdatedAt,
                    _ => null
                };
            }
            else if (c.Module == "quotations" && q != null)
            {
                val = rawKey switch
                {
                    "quotationNumber" => q.QuotationNumber,
                    "customerName" => q.CustomerName,
                    "projectName" => q.ProjectName,
                    "accountOwner" => q.AccountOwner ?? q.SelectedAccountOwner ?? q.CreatedByName,
                    "revisionCode" => q.RevisionCode,
                    "quotationStatus" => q.QuotationStatus,
                    "status" => q.Status,
                    "subTotal" => q.SubTotal,
                    "taxAmount" => q.TaxAmount,
                    "totalAmount" => q.TotalAmount,
                    "validUntil" => q.ValidUntil,
                    "createdAt" => q.CreatedAt,
                    "updatedAt" => q.UpdatedAt,
                    _ => null
                };
            }

            dict[c.Key] = val;
        }
        return dict;
    }
}
