using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public interface IQuotationContextService
{
    Task<QuotationContextResponse> ResolveContextAsync(QuotationContextRequest req, CancellationToken ct = default);
    Task<RevisionContextDto?> GetRevisionContextAsync(string quotationId, CancellationToken ct = default);
}

public class QuotationContextService : IQuotationContextService
{
    private readonly AppDbContext _db;
    private readonly IQuotationRevisionNumberService _revNumberService;

    public QuotationContextService(AppDbContext db, IQuotationRevisionNumberService revNumberService)
    {
        _db = db;
        _revNumberService = revNumberService;
    }

    public async Task<RevisionContextDto?> GetRevisionContextAsync(string quotationId, CancellationToken ct = default)
    {
        var q = await _db.CrmQuotations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == quotationId, ct);
        if (q is null) return null;

        var parentId = q.ParentQuotationId ?? q.Id;
        var state = await BuildRevisionStateAsync(parentId, q.QuotationContext, q, ct);

        return new RevisionContextDto(
            QuotationId: parentId,
            CurrentRevisionNumber: state.CurrentRevisionNumber,
            NextRevisionCode: state.NextRevisionCode,
            NextRevisionAllowed: state.NextRevisionAllowed,
            QuotationStatus: state.QuotationStatus,
            SavedRevisionAmounts: state.SavedRevisionAmounts,
            RevisionLocks: state.RevisionLocks,
            Revisions: state.Revisions
        );
    }

    public async Task<QuotationContextResponse> ResolveContextAsync(QuotationContextRequest req, CancellationToken ct = default)
    {
        var context = string.Equals(req.QuotationContext, "deal", StringComparison.OrdinalIgnoreCase) ||
                      !string.IsNullOrWhiteSpace(req.DealId)
            ? "deal"
            : "account";

        PgLeadAccount? account = null;
        PgDeal? deal = null;

        if (context == "deal")
        {
            var dealId = !string.IsNullOrWhiteSpace(req.DealId) ? req.DealId : req.SourceDealId;
            if (!string.IsNullOrWhiteSpace(dealId))
                deal = await _db.Deals.AsNoTracking().FirstOrDefaultAsync(x => x.Id == dealId, ct);

            var accId = !string.IsNullOrWhiteSpace(req.AccountId) ? req.AccountId : deal?.AccountId;
            if (!string.IsNullOrWhiteSpace(accId))
                account = await _db.Leads.AsNoTracking().FirstOrDefaultAsync(x => x.Id == accId && !x.IsDeleted, ct);

            if (account is null && deal is not null && !string.IsNullOrWhiteSpace(deal.AccountNumber))
            {
                account = await _db.Leads.AsNoTracking()
                    .FirstOrDefaultAsync(x => x.AccountNumber == deal.AccountNumber && !x.IsDeleted, ct);
            }
        }
        else if (!string.IsNullOrWhiteSpace(req.AccountId))
        {
            account = await _db.Leads.AsNoTracking().FirstOrDefaultAsync(x => x.Id == req.AccountId && !x.IsDeleted, ct);
        }

        var entityId = context == "deal" ? (deal?.Id ?? req.DealId ?? string.Empty) : (account?.Id ?? req.AccountId ?? string.Empty);

        var latest = string.IsNullOrWhiteSpace(entityId)
            ? null
            : await _db.CrmQuotations.AsNoTracking()
                .Where(x => x.QuotationContext == context && x.EntityId == entityId)
                .OrderByDescending(x => x.RevisionNo)
                .ThenByDescending(x => x.CreatedAt)
                .FirstOrDefaultAsync(ct);

        var parentId = latest?.ParentQuotationId ?? latest?.Id;
        var state = await BuildRevisionStateAsync(parentId, context, latest, ct);

        var locks = new Dictionary<string, bool>
        {
            ["quotationNumberLocked"] = latest is not null,
            ["approvedLocked"] = string.Equals(state.QuotationStatus, "Approved", StringComparison.OrdinalIgnoreCase)
        };

        static string? Clean(string? val) =>
            string.IsNullOrWhiteSpace(val) || string.Equals(val.Trim(), "Not Available", StringComparison.OrdinalIgnoreCase)
                ? null
                : val.Trim();

        var autofill = new QuotationAutofillDto(
            ProjectName: Clean(deal?.ProjectName) ?? Clean(deal?.DealName) ?? Clean(account?.ProjectName) ?? string.Empty,
            ArchitectName: Clean(deal?.ConsultantName) ?? Clean(account?.ConsultantName) ?? string.Empty,
            PmcName: Clean(deal?.PmcName) ?? Clean(account?.PmcName) ?? string.Empty,
            ProductName: Clean(latest?.ProductName) ?? string.Empty,
            ProductGroup: Clean(latest?.ProductGroup) ?? Clean(deal?.ProductCategory) ?? Clean(account?.ProductCategory) ?? string.Empty,
            TtaOrg: Clean(latest?.TtaOrg) ?? "Lumos Automation Solutions",
            Hsn: Clean(latest?.HsnCode) ?? string.Empty,
            CompanyName: Clean(deal?.CustomerName) ?? Clean(account?.AccountName) ?? Clean(account?.CustomerName) ?? string.Empty,
            ContactPerson: Clean(deal?.ContactPerson) ?? Clean(account?.ContactPerson) ?? string.Empty,
            Telephone: Clean(deal?.ContactMobile) ?? Clean(account?.ContactMobile) ?? string.Empty,
            Email: Clean(deal?.ContactEmail) ?? Clean(account?.ContactEmail) ?? string.Empty,
            Address: Clean(deal?.Address) ?? Clean(account?.Address) ?? string.Empty,
            City: Clean(deal?.City) ?? Clean(account?.City) ?? string.Empty,
            State: Clean(deal?.State) ?? Clean(account?.State) ?? string.Empty,
            Gstin: Clean(deal?.Gstin) ?? Clean(account?.Gstin) ?? string.Empty,
            AccountOwner: Clean(deal?.DealOwner) ?? Clean(account?.AccountOwner) ?? string.Empty
        );

        return new QuotationContextResponse(
            SavedRevisions: state.Revisions,
            Locks: locks,
            Autofill: autofill,
            CurrentRevisionCode: state.CurrentRevisionCode,
            CurrentRevisionNumber: state.CurrentRevisionNumber,
            NextRevisionCode: state.NextRevisionCode,
            NextRevisionAllowed: state.NextRevisionAllowed,
            QuotationStatus: state.QuotationStatus,
            LatestQuotationId: latest?.Id,
            LatestQuotationNumber: latest?.QuotationNumber,
            RevisionAmounts: state.SavedRevisionAmounts,
            SavedRevisionAmounts: state.SavedRevisionAmounts,
            RevisionLocks: state.RevisionLocks
        );
    }

    private async Task<(
        List<QuotationRevisionDto> Revisions,
        Dictionary<string, decimal> SavedRevisionAmounts,
        Dictionary<string, bool> RevisionLocks,
        int CurrentRevisionNumber,
        string CurrentRevisionCode,
        string? NextRevisionCode,
        bool NextRevisionAllowed,
        string QuotationStatus)> BuildRevisionStateAsync(
        string? parentId,
        string context,
        PgCrmQuotation? latestQuote,
        CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(parentId))
        {
            return (
                new List<QuotationRevisionDto>(),
                new Dictionary<string, decimal>(),
                new Dictionary<string, bool> { ["R0"] = false },
                0,
                "R0",
                "R0",
                true,
                "Open"
            );
        }

        var revisions = await _db.QuotationRevisions.AsNoTracking()
            .Where(x => x.ParentQuotationId == parentId && x.QuotationContext == context)
            .OrderBy(x => x.RevisionNo)
            .Select(r => new QuotationRevisionDto(
                r.Id, r.QuotationId, r.ParentQuotationId, r.RevisionNo, r.RevisionCode,
                r.RevisionReason, r.QuotationNumber, r.TotalAmount, r.Status,
                r.OwnerId, r.OwnerName, r.CreatedByName, r.ApprovedBy, r.ApprovedAt, r.CreatedAt))
            .ToListAsync(ct);

        var savedAmounts = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase);
        var revLocks = new Dictionary<string, bool>(StringComparer.OrdinalIgnoreCase);

        foreach (var rev in revisions)
        {
            savedAmounts[rev.RevisionCode] = rev.TotalAmount;
            revLocks[rev.RevisionCode] = true; // Saved revisions are permanently locked
        }

        // Fallback to revision_amounts table if revisions list was empty for any legacy row
        if (revisions.Count == 0 && latestQuote is not null)
        {
            var code = _revNumberService.FormatRevisionCode(latestQuote.RevisionNo);
            savedAmounts[code] = (decimal)latestQuote.TotalAmount;
            revLocks[code] = true;
        }

        var latestRev = revisions.LastOrDefault();
        var currentRevNo = latestRev?.RevisionNo ?? latestQuote?.RevisionNo ?? 0;
        var currentRevCode = _revNumberService.FormatRevisionCode(currentRevNo);
        var status = latestRev?.Status ?? latestQuote?.QuotationStatus ?? "Open";
        var isApproved = string.Equals(status, "Approved", StringComparison.OrdinalIgnoreCase);

        string? nextRevCode = isApproved ? null : _revNumberService.FormatRevisionCode(currentRevNo + 1);
        var nextAllowed = !isApproved;

        if (nextAllowed && nextRevCode is not null)
            revLocks[nextRevCode] = false;

        return (revisions, savedAmounts, revLocks, currentRevNo, currentRevCode, nextRevCode, nextAllowed, status);
    }
}
