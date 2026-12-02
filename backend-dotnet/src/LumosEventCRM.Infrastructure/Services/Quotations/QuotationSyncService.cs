using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public interface IQuotationSyncService
{
    Task SyncOnQuotationSavedAsync(PgCrmQuotation quotation, CancellationToken ct = default);
    Task SupersedeSiblingRevisionsAsync(PgCrmQuotation approvedQuotation, CancellationToken ct = default);
}

public class QuotationSyncService : IQuotationSyncService
{
    private readonly AppDbContext _db;

    public QuotationSyncService(AppDbContext db)
    {
        _db = db;
    }

    public async Task SyncOnQuotationSavedAsync(PgCrmQuotation q, CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;

        if (string.Equals(q.QuotationContext, "deal", StringComparison.OrdinalIgnoreCase) &&
            !string.IsNullOrWhiteSpace(q.DealId))
        {
            var deal = await _db.Deals.FirstOrDefaultAsync(x => x.Id == q.DealId, ct);
            if (deal is not null)
            {
                deal.QuotationStatus = q.QuotationStatus;
                if (!string.IsNullOrWhiteSpace(q.ProductGroup)) deal.ProductCategory = q.ProductGroup;
                if (!string.IsNullOrWhiteSpace(q.ProjectName)) deal.ProjectName = q.ProjectName;
                deal.UpdatedAt = now;
            }
        }

        var leadId = q.CustomerId ?? (q.QuotationContext == "account" ? q.EntityId : null);
        if (!string.IsNullOrWhiteSpace(leadId))
        {
            var lead = await _db.Leads.FirstOrDefaultAsync(x => x.Id == leadId && !x.IsDeleted, ct);
            if (lead is not null)
            {
                if (!string.IsNullOrWhiteSpace(q.ProductGroup)) lead.ProductCategory = q.ProductGroup;
                if (!string.IsNullOrWhiteSpace(q.ProjectName)) lead.ProjectName = q.ProjectName;
                lead.UpdatedAt = now;
            }
        }
    }

    public async Task SupersedeSiblingRevisionsAsync(PgCrmQuotation approved, CancellationToken ct = default)
    {
        var parentId = approved.ParentQuotationId ?? approved.Id;

        var siblings = await _db.CrmQuotations
            .Where(x =>
                x.Id != approved.Id &&
                x.QuotationContext == approved.QuotationContext &&
                x.EntityId == approved.EntityId &&
                (x.ParentQuotationId == parentId || x.Id == parentId))
            .ToListAsync(ct);

        var now = DateTime.UtcNow;
        foreach (var sib in siblings)
        {
            sib.Status = "SUPERSEDED";
            sib.QuotationStatus = "SUPERSEDED";
            sib.UpdatedAt = now;
        }

        var revRows = await _db.QuotationRevisions
            .Where(x =>
                x.QuotationId != approved.Id &&
                x.ParentQuotationId == parentId &&
                x.QuotationContext == approved.QuotationContext)
            .ToListAsync(ct);

        foreach (var r in revRows)
        {
            r.Status = "SUPERSEDED";
            r.UpdatedAt = now;
        }
    }
}
