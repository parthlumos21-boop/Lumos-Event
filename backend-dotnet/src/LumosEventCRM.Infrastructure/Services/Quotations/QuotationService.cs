using System.Text.Json;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public interface IQuotationService
{
    Task<IReadOnlyList<QuotationDto>> ListAsync(string? entityType, string? entityId, CancellationToken ct = default);
    Task<QuotationDto?> GetByIdAsync(string id, CancellationToken ct = default);
    Task<QuotationDto> CreateAsync(SaveQuotationRequest req, string actorId, string actorName, string actorEmail, CancellationToken ct = default);
    Task<QuotationDto> UpdateAsync(string id, SaveQuotationRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<QuotationRevisionDto>> GetRevisionsAsync(string id, CancellationToken ct = default);
    Task<QuotationDto> CreateRevisionAsync(string id, CreateRevisionRequest req, string actorId, string actorName, string actorEmail, CancellationToken ct = default);
    Task<QuotationDto> ApproveRevisionAsync(string quotationId, string revisionId, string actorId, string actorName, string? remarks, CancellationToken ct = default);
    Task<QuotationDto> RejectRevisionAsync(string quotationId, string revisionId, string actorId, string actorName, string? remarks, CancellationToken ct = default);
    Task<QuotationDto> UpdateStatusAsync(string id, string status, CancellationToken ct = default);
    Task DeleteAsync(string id, string actorId, bool isAdmin, CancellationToken ct = default);
    Task<QuotationDto> CloneAsync(string id, string actorId, string actorName, string actorEmail, CancellationToken ct = default);
}

public class QuotationService : IQuotationService
{
    private static readonly JsonSerializerOptions JsonOpts = new() { PropertyNameCaseInsensitive = true };

    private readonly AppDbContext _db;
    private readonly IQuotationNumberService _numberService;
    private readonly IQuotationOwnerCodeService _ownerCodeService;
    private readonly IQuotationRevisionNumberService _revNumberService;
    private readonly IQuotationCalculationService _calcService;
    private readonly IQuotationRevisionAmountService _revAmountService;
    private readonly IQuotationSyncService _syncService;

    public QuotationService(
        AppDbContext db,
        IQuotationNumberService numberService,
        IQuotationOwnerCodeService ownerCodeService,
        IQuotationRevisionNumberService revNumberService,
        IQuotationCalculationService calcService,
        IQuotationRevisionAmountService revAmountService,
        IQuotationSyncService syncService)
    {
        _db = db;
        _numberService = numberService;
        _ownerCodeService = ownerCodeService;
        _revNumberService = revNumberService;
        _calcService = calcService;
        _revAmountService = revAmountService;
        _syncService = syncService;
    }

    public async Task<IReadOnlyList<QuotationDto>> ListAsync(string? entityType, string? entityId, CancellationToken ct = default)
    {
        IQueryable<PgCrmQuotation> query = _db.CrmQuotations.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(entityType))
        {
            var ctx = entityType.Trim().ToLowerInvariant();
            query = query.Where(x => x.QuotationContext == ctx || x.EntityType == ctx);
        }
        if (!string.IsNullOrWhiteSpace(entityId))
            query = query.Where(x => x.EntityId == entityId);

        var rows = await query.OrderByDescending(x => x.CreatedAt).ToListAsync(ct);
        var result = new List<QuotationDto>(rows.Count);
        foreach (var row in rows)
            result.Add(await MapDtoAsync(row, ct));
        return result;
    }

    public async Task<QuotationDto?> GetByIdAsync(string id, CancellationToken ct = default)
    {
        var q = await _db.CrmQuotations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        return q is null ? null : await MapDtoAsync(q, ct);
    }

    public Task<QuotationDto> CreateAsync(
        SaveQuotationRequest req,
        string actorId,
        string actorName,
        string actorEmail,
        CancellationToken ct = default)
    {
        return QuotationConcurrencyHelper.ExecuteWithDeadlockRetryAsync(async token =>
        {
            var context = string.Equals(req.QuotationContext, "deal", StringComparison.OrdinalIgnoreCase) ||
                          string.Equals(req.EntityType, "deal", StringComparison.OrdinalIgnoreCase)
                ? "deal"
                : "account";

            var entityId = !string.IsNullOrWhiteSpace(req.EntityId)
                ? req.EntityId!
                : context == "deal" ? (req.DealId ?? string.Empty) : (req.AccountId ?? string.Empty);

            if (string.IsNullOrWhiteSpace(entityId))
                throw new ArgumentException("Valid accountId or dealId is required.");

            string? customerId = req.AccountId;
            string? dealId = context == "deal" ? (req.DealId ?? entityId) : null;

            if (context == "deal" && string.IsNullOrWhiteSpace(customerId))
            {
                customerId = await _db.Deals.AsNoTracking()
                    .Where(d => d.Id == entityId)
                    .Select(d => d.AccountId)
                    .FirstOrDefaultAsync(token);
            }
            else if (context == "account")
            {
                customerId ??= entityId;
            }

            var calc = _calcService.Calculate(
                req.Items,
                req.SubTotal ?? req.R0Amount,
                req.DiscountAmount,
                req.TaxPercent,
                req.TotalAmount ?? req.R0Amount);

            await using var tx = await _db.Database.BeginTransactionAsync(token);

            var refDate = req.QuotationDate ?? DateTime.UtcNow;
            var ownerCode = await _ownerCodeService.ResolveOwnerCodeAsync(actorId, token);

            string baseQuoteNo;
            long seq = 0;
            int fy = 0;

            if (!string.IsNullOrWhiteSpace(req.RequestedQuotationNumber))
            {
                var requested = _revNumberService.StripRevisionSuffix(req.RequestedQuotationNumber);
                var conflict = await _db.CrmQuotations.AsNoTracking()
                    .AnyAsync(x => x.QuotationNumber == requested || x.QuoteNumber == requested, token);
                if (conflict)
                    throw new InvalidOperationException($"Quotation number '{requested}' is already in use.");
                baseQuoteNo = requested;
            }
            else
            {
                var allocated = await _numberService.AllocateBaseNumberAsync(refDate, ownerCode, token);
                baseQuoteNo = allocated.BaseNumber;
                seq = allocated.Sequence;
                fy = allocated.FinancialYear;
            }

            var revNo = _revNumberService.ParseRevisionNo(req.RevisionCode);
            var revCode = _revNumberService.FormatRevisionCode(revNo);
            var fullQuoteNo = _revNumberService.FormatRevisionNumber(baseQuoteNo, revNo);
            var now = DateTime.UtcNow;
            var id = ObjectId.GenerateNewId().ToString();
            var parentId = !string.IsNullOrWhiteSpace(req.ParentQuotationId) ? req.ParentQuotationId! : id;
            var status = string.IsNullOrWhiteSpace(req.Status) ? "Open" : req.Status.Trim();

            var legacyItems = calc.LineItems.Select(li => new CrmQuotationItem
            {
                Description = li.Description,
                Quantity = (double)li.Quantity,
                UnitPrice = (double)li.UnitPrice,
                Amount = (double)li.TotalAmount
            }).ToList();

            var entity = new PgCrmQuotation
            {
                Id = id,
                QuoteNumber = baseQuoteNo,
                QuotationNumber = fullQuoteNo,
                QuotationSequence = seq,
                QuotationSequenceMonth = fy,
                EntityType = context,
                EntityId = entityId,
                CustomerId = customerId,
                DealId = dealId,
                QuotationContext = context,
                ParentQuotationId = parentId,
                RevisionNo = revNo,
                RevisionCode = revCode,
                RevisionReason = req.RevisionReason,
                QuotationStatus = status,
                Status = status,
                Version = 1,
                CustomerName = req.CustomerName,
                ProjectName = req.ProjectName,
                ProductGroup = req.ProductGroup,
                ProductName = req.ProductName,
                HsnCode = req.HsnCode,
                TtaOrg = req.TtaOrg,
                AccountOwner = actorName,
                SelectedAccountOwner = actorName,
                ItemsJson = JsonSerializer.Serialize(legacyItems),
                SubTotal = (double)calc.SubTotal,
                DiscountAmount = (double)calc.DiscountAmount,
                TaxPercent = (double)calc.TaxPercent,
                TaxAmount = (double)calc.TaxAmount,
                TotalAmount = (double)calc.TotalAmount,
                Currency = string.IsNullOrWhiteSpace(req.Currency) ? "INR" : req.Currency.Trim(),
                ValidUntil = req.ValidUntil?.ToUniversalTime(),
                Notes = req.Notes,
                MetadataJson = req.Metadata.HasValue ? req.Metadata.Value.GetRawText() : null,
                CreatedBy = actorId,
                CreatedByName = actorName,
                CreatedByEmail = actorEmail,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.CrmQuotations.Add(entity);

            foreach (var li in calc.LineItems)
            {
                _db.QuotationLineItems.Add(new PgQuotationLineItem
                {
                    Id = ObjectId.GenerateNewId().ToString(),
                    QuotationId = entity.Id,
                    ProductName = li.ProductName,
                    ProductGroup = li.ProductGroup,
                    Hsn = li.Hsn,
                    Description = li.Description,
                    Quantity = li.Quantity,
                    Unit = li.Unit,
                    UnitPrice = li.UnitPrice,
                    Discount = li.Discount,
                    TaxRate = li.TaxRate,
                    TaxAmount = li.TaxAmount,
                    TotalAmount = li.TotalAmount,
                    LineOrder = li.LineOrder
                });
            }

            _db.QuotationRevisions.Add(new PgQuotationRevision
            {
                Id = ObjectId.GenerateNewId().ToString(),
                QuotationId = entity.Id,
                ParentQuotationId = parentId,
                QuotationContext = context,
                RevisionNo = revNo,
                RevisionCode = revCode,
                RevisionReason = req.RevisionReason,
                QuotationNumber = fullQuoteNo,
                TotalAmount = calc.TotalAmount,
                Status = status,
                OwnerId = actorId,
                OwnerName = actorName,
                CreatedBy = actorId,
                CreatedByName = actorName,
                Version = 1,
                CreatedAt = now,
                UpdatedAt = now
            });

            await _revAmountService.UpsertRevisionAmountAsync(
                entity.Id, parentId, context, revCode, calc.TotalAmount, token);

            await _syncService.SyncOnQuotationSavedAsync(entity, token);

            await _db.SaveChangesAsync(token);
            await tx.CommitAsync(token);

            return await MapDtoAsync(entity, token);
        }, ct);
    }

    public Task<QuotationDto> UpdateAsync(string id, SaveQuotationRequest req, CancellationToken ct = default)
    {
        return QuotationConcurrencyHelper.ExecuteWithDeadlockRetryAsync(async token =>
        {
            await using var tx = await _db.Database.BeginTransactionAsync(token);
            await QuotationConcurrencyHelper.AcquireQuotationRowLockAsync(_db, id, token);

            var entity = await _db.CrmQuotations.FirstOrDefaultAsync(x => x.Id == id, token)
                ?? throw new KeyNotFoundException("Quotation not found.");

            var calc = _calcService.Calculate(
                req.Items,
                req.SubTotal ?? req.R0Amount,
                req.DiscountAmount,
                req.TaxPercent,
                req.TotalAmount ?? req.R0Amount);

            var now = DateTime.UtcNow;
            if (!string.IsNullOrWhiteSpace(req.CustomerName)) entity.CustomerName = req.CustomerName;
            if (!string.IsNullOrWhiteSpace(req.ProjectName)) entity.ProjectName = req.ProjectName;
            if (!string.IsNullOrWhiteSpace(req.ProductGroup)) entity.ProductGroup = req.ProductGroup;
            if (!string.IsNullOrWhiteSpace(req.ProductName)) entity.ProductName = req.ProductName;
            if (!string.IsNullOrWhiteSpace(req.HsnCode)) entity.HsnCode = req.HsnCode;
            if (!string.IsNullOrWhiteSpace(req.TtaOrg)) entity.TtaOrg = req.TtaOrg;
            if (!string.IsNullOrWhiteSpace(req.Currency)) entity.Currency = req.Currency.Trim();
            if (req.ValidUntil.HasValue) entity.ValidUntil = req.ValidUntil.Value.ToUniversalTime();
            if (req.Notes is not null) entity.Notes = req.Notes;
            if (req.Metadata.HasValue) entity.MetadataJson = req.Metadata.Value.GetRawText();

            entity.SubTotal = (double)calc.SubTotal;
            entity.DiscountAmount = (double)calc.DiscountAmount;
            entity.TaxPercent = (double)calc.TaxPercent;
            entity.TaxAmount = (double)calc.TaxAmount;
            entity.TotalAmount = (double)calc.TotalAmount;
            entity.Version += 1;
            entity.UpdatedAt = now;

            var parentId = entity.ParentQuotationId ?? entity.Id;
            var revRow = await _db.QuotationRevisions.FirstOrDefaultAsync(x => x.QuotationId == entity.Id, token);
            if (revRow is not null)
            {
                revRow.TotalAmount = calc.TotalAmount;
                revRow.Version += 1;
                revRow.UpdatedAt = now;
            }

            await _revAmountService.UpsertRevisionAmountAsync(
                entity.Id, parentId, entity.QuotationContext, entity.RevisionCode, calc.TotalAmount, token);

            await _syncService.SyncOnQuotationSavedAsync(entity, token);

            await _db.SaveChangesAsync(token);
            await tx.CommitAsync(token);

            return await MapDtoAsync(entity, token);
        }, ct);
    }

    public async Task<IReadOnlyList<QuotationRevisionDto>> GetRevisionsAsync(string id, CancellationToken ct = default)
    {
        var q = await _db.CrmQuotations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (q is null) return Array.Empty<QuotationRevisionDto>();

        var parentId = q.ParentQuotationId ?? q.Id;
        return await _db.QuotationRevisions.AsNoTracking()
            .Where(x => x.ParentQuotationId == parentId && x.QuotationContext == q.QuotationContext)
            .OrderBy(x => x.RevisionNo)
            .Select(r => new QuotationRevisionDto(
                r.Id, r.QuotationId, r.ParentQuotationId, r.RevisionNo, r.RevisionCode,
                r.RevisionReason, r.QuotationNumber, r.TotalAmount, r.Status,
                r.OwnerId, r.OwnerName, r.CreatedByName, r.ApprovedBy, r.ApprovedAt, r.CreatedAt))
            .ToListAsync(ct);
    }

    public Task<QuotationDto> CreateRevisionAsync(
        string id,
        CreateRevisionRequest req,
        string actorId,
        string actorName,
        string actorEmail,
        CancellationToken ct = default)
    {
        return QuotationConcurrencyHelper.ExecuteWithDeadlockRetryAsync(async token =>
        {
            await using var tx = await _db.Database.BeginTransactionAsync(token);

            var source = await _db.CrmQuotations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, token)
                ?? throw new KeyNotFoundException("Source quotation not found.");

            var parentId = source.ParentQuotationId ?? source.Id;

            // Deterministic lock order: lock master quotation row first
            await QuotationConcurrencyHelper.AcquireQuotationRowLockAsync(_db, parentId, token);

            var existingRevs = await _db.QuotationRevisions
                .Where(x => x.ParentQuotationId == parentId && x.QuotationContext == source.QuotationContext)
                .OrderBy(x => x.RevisionNo)
                .ToListAsync(token);

            var latestRev = existingRevs.LastOrDefault();
            var latestStatus = latestRev?.Status ?? source.QuotationStatus;

            if (string.Equals(latestStatus, "Approved", StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException("Cannot create a new revision after a quotation has been Approved.");

            var nextRevNo = (latestRev?.RevisionNo ?? source.RevisionNo) + 1;
            var nextRevCode = _revNumberService.FormatRevisionCode(nextRevNo);

            if (!string.IsNullOrWhiteSpace(req.RevisionCode) &&
                !string.Equals(req.RevisionCode.Trim(), nextRevCode, StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException($"Expected next revision '{nextRevCode}', received '{req.RevisionCode}'.");
            }

            var baseNo = !string.IsNullOrWhiteSpace(source.QuoteNumber)
                ? source.QuoteNumber!
                : _revNumberService.StripRevisionSuffix(source.QuotationNumber);
            var nextQuoteNumber = _revNumberService.FormatRevisionNumber(baseNo, nextRevNo);

            var amount = req.RevisionAmount ?? req.TotalAmount ?? (decimal)source.TotalAmount;
            if (amount < 0)
                throw new ArgumentException("Revision amount cannot be negative.");

            var taxPercent = req.TaxPercent ?? (decimal)source.TaxPercent;
            var now = DateTime.UtcNow;

            var revEntity = new PgCrmQuotation
            {
                Id = ObjectId.GenerateNewId().ToString(),
                QuoteNumber = baseNo,
                QuotationNumber = nextQuoteNumber,
                QuotationSequence = source.QuotationSequence,
                QuotationSequenceMonth = source.QuotationSequenceMonth,
                EntityType = source.EntityType,
                EntityId = source.EntityId,
                CustomerId = source.CustomerId,
                DealId = source.DealId,
                QuotationContext = source.QuotationContext,
                ParentQuotationId = parentId,
                RevisionNo = nextRevNo,
                RevisionCode = nextRevCode,
                RevisionReason = req.RevisionReason,
                QuotationStatus = "Open",
                Status = "Open",
                Version = 1,
                CustomerName = source.CustomerName,
                ProjectName = source.ProjectName,
                ProductGroup = source.ProductGroup,
                ProductName = source.ProductName,
                HsnCode = source.HsnCode,
                TtaOrg = source.TtaOrg,
                AccountOwner = source.AccountOwner,
                SelectedAccountOwner = source.SelectedAccountOwner,
                ItemsJson = source.ItemsJson,
                SubTotal = (double)amount,
                DiscountAmount = source.DiscountAmount,
                TaxPercent = (double)taxPercent,
                TaxAmount = Math.Round((double)amount * (double)taxPercent / 100.0, 2),
                TotalAmount = (double)amount,
                Currency = source.Currency,
                ValidUntil = req.ValidUntil?.ToUniversalTime() ?? source.ValidUntil,
                Notes = req.Notes ?? source.Notes,
                MetadataJson = req.Metadata.HasValue ? req.Metadata.Value.GetRawText() : source.MetadataJson,
                CreatedBy = actorId,
                CreatedByName = actorName,
                CreatedByEmail = actorEmail,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.CrmQuotations.Add(revEntity);
            _db.QuotationRevisions.Add(new PgQuotationRevision
            {
                Id = ObjectId.GenerateNewId().ToString(),
                QuotationId = revEntity.Id,
                ParentQuotationId = parentId,
                QuotationContext = source.QuotationContext,
                RevisionNo = nextRevNo,
                RevisionCode = nextRevCode,
                RevisionReason = req.RevisionReason,
                QuotationNumber = nextQuoteNumber,
                TotalAmount = amount,
                Status = "Open",
                OwnerId = actorId,
                OwnerName = actorName,
                CreatedBy = actorId,
                CreatedByName = actorName,
                Version = 1,
                CreatedAt = now,
                UpdatedAt = now
            });

            await _revAmountService.UpsertRevisionAmountAsync(
                revEntity.Id, parentId, source.QuotationContext, nextRevCode, amount, token);

            await _syncService.SyncOnQuotationSavedAsync(revEntity, token);

            await _db.SaveChangesAsync(token);
            await tx.CommitAsync(token);

            return await MapDtoAsync(revEntity, token);
        }, ct);
    }

    public Task<QuotationDto> ApproveRevisionAsync(
        string quotationId,
        string revisionId,
        string actorId,
        string actorName,
        string? remarks,
        CancellationToken ct = default)
        => SetRevisionDecisionAsync(quotationId, revisionId, "Approved", actorId, actorName, remarks, ct);

    public Task<QuotationDto> RejectRevisionAsync(
        string quotationId,
        string revisionId,
        string actorId,
        string actorName,
        string? remarks,
        CancellationToken ct = default)
        => SetRevisionDecisionAsync(quotationId, revisionId, "Rejected", actorId, actorName, remarks, ct);

    private Task<QuotationDto> SetRevisionDecisionAsync(
        string quotationId,
        string revisionId,
        string decision,
        string actorId,
        string actorName,
        string? remarks,
        CancellationToken ct)
    {
        return QuotationConcurrencyHelper.ExecuteWithDeadlockRetryAsync(async token =>
        {
            await using var tx = await _db.Database.BeginTransactionAsync(token);

            var rev = await _db.QuotationRevisions
                .FirstOrDefaultAsync(x => x.Id == revisionId || x.QuotationId == revisionId, token)
                ?? throw new KeyNotFoundException("Revision not found.");

            await QuotationConcurrencyHelper.AcquireQuotationRowLockAsync(_db, rev.ParentQuotationId, token);

            var quote = await _db.CrmQuotations.FirstOrDefaultAsync(x => x.Id == rev.QuotationId, token)
                ?? throw new KeyNotFoundException("Quotation not found.");

            if (string.Equals(rev.Status, "Approved", StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException("Revision is already Approved and permanently locked.");

            var now = DateTime.UtcNow;
            rev.Status = decision;
            rev.Version += 1;
            rev.UpdatedAt = now;
            if (decision == "Approved")
            {
                rev.ApprovedBy = actorId;
                rev.ApprovedAt = now;
            }

            quote.Status = decision;
            quote.QuotationStatus = decision;
            quote.Version += 1;
            quote.UpdatedAt = now;

            _db.RevisionApprovals.Add(new PgRevisionApproval
            {
                Id = ObjectId.GenerateNewId().ToString(),
                RevisionId = rev.Id,
                Action = decision,
                Remarks = remarks,
                ActionBy = actorId,
                ActionByName = actorName,
                ActionAt = now
            });

            if (decision == "Approved")
                await _syncService.SupersedeSiblingRevisionsAsync(quote, token);

            await _syncService.SyncOnQuotationSavedAsync(quote, token);

            await _db.SaveChangesAsync(token);
            await tx.CommitAsync(token);

            return await MapDtoAsync(quote, token);
        }, ct);
    }

    public Task<QuotationDto> UpdateStatusAsync(string id, string status, CancellationToken ct = default)
    {
        return QuotationConcurrencyHelper.ExecuteWithDeadlockRetryAsync(async token =>
        {
            await using var tx = await _db.Database.BeginTransactionAsync(token);
            await QuotationConcurrencyHelper.AcquireQuotationRowLockAsync(_db, id, token);

            var entity = await _db.CrmQuotations.FirstOrDefaultAsync(x => x.Id == id, token)
                ?? throw new KeyNotFoundException("Quotation not found.");

            var cleanStatus = status.Trim();
            var now = DateTime.UtcNow;
            entity.Status = cleanStatus;
            entity.QuotationStatus = cleanStatus;
            entity.Version += 1;
            entity.UpdatedAt = now;

            var rev = await _db.QuotationRevisions.FirstOrDefaultAsync(x => x.QuotationId == entity.Id, token);
            if (rev is not null)
            {
                rev.Status = cleanStatus;
                rev.Version += 1;
                rev.UpdatedAt = now;
            }

            if (string.Equals(cleanStatus, "Approved", StringComparison.OrdinalIgnoreCase))
                await _syncService.SupersedeSiblingRevisionsAsync(entity, token);

            await _syncService.SyncOnQuotationSavedAsync(entity, token);

            await _db.SaveChangesAsync(token);
            await tx.CommitAsync(token);

            return await MapDtoAsync(entity, token);
        }, ct);
    }

    public Task DeleteAsync(string id, string actorId, bool isAdmin, CancellationToken ct = default)
    {
        if (!isAdmin)
            throw new UnauthorizedAccessException("Only administrators can delete quotations.");

        return QuotationConcurrencyHelper.ExecuteWithDeadlockRetryAsync<bool>(async token =>
        {
            await using var tx = await _db.Database.BeginTransactionAsync(token);
            await QuotationConcurrencyHelper.AcquireQuotationRowLockAsync(_db, id, token);

            var entity = await _db.CrmQuotations.FirstOrDefaultAsync(x => x.Id == id, token)
                ?? throw new KeyNotFoundException("Quotation not found.");

            if (string.Equals(entity.Status, "Approved", StringComparison.OrdinalIgnoreCase) ||
                string.Equals(entity.QuotationStatus, "Approved", StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException("Approved quotations cannot be deleted.");
            }

            var lineItems = await _db.QuotationLineItems.Where(x => x.QuotationId == id).ToListAsync(token);
            if (lineItems.Count > 0) _db.QuotationLineItems.RemoveRange(lineItems);

            var attachments = await _db.QuotationAttachments.Where(x => x.QuotationId == id).ToListAsync(token);
            if (attachments.Count > 0) _db.QuotationAttachments.RemoveRange(attachments);

            var revisions = await _db.QuotationRevisions.Where(x => x.QuotationId == id).ToListAsync(token);
            if (revisions.Count > 0)
            {
                var revIds = revisions.Select(r => r.Id).ToList();
                var approvals = await _db.RevisionApprovals.Where(a => revIds.Contains(a.RevisionId)).ToListAsync(token);
                if (approvals.Count > 0) _db.RevisionApprovals.RemoveRange(approvals);
                _db.QuotationRevisions.RemoveRange(revisions);
            }

            var revAmounts = await _db.QuotationRevisionAmounts.Where(x => x.QuotationId == id).ToListAsync(token);
            if (revAmounts.Count > 0) _db.QuotationRevisionAmounts.RemoveRange(revAmounts);

            var ownership = await _db.QuotationOwnershipHistories.Where(x => x.QuotationId == id).ToListAsync(token);
            if (ownership.Count > 0) _db.QuotationOwnershipHistories.RemoveRange(ownership);

            _db.CrmQuotations.Remove(entity);
            await _db.SaveChangesAsync(token);
            await tx.CommitAsync(token);
            return true;
        }, ct);
    }

    public Task<QuotationDto> CloneAsync(string id, string actorId, string actorName, string actorEmail, CancellationToken ct = default)
    {
        return QuotationConcurrencyHelper.ExecuteWithDeadlockRetryAsync(async token =>
        {
            await using var tx = await _db.Database.BeginTransactionAsync(token);

            var source = await _db.CrmQuotations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, token)
                ?? throw new KeyNotFoundException("Quotation not found.");

            var sourceItems = await _db.QuotationLineItems.AsNoTracking()
                .Where(x => x.QuotationId == id)
                .OrderBy(x => x.LineOrder)
                .ToListAsync(token);

            var ownerCode = await _ownerCodeService.ResolveOwnerCodeAsync(actorId, token);
            var allocated = await _numberService.AllocateBaseNumberAsync(DateTime.UtcNow, ownerCode, token);

            var newId = ObjectId.GenerateNewId().ToString();
            var revCode = "R0";
            var fullQuoteNo = _revNumberService.FormatRevisionNumber(allocated.BaseNumber, 0);
            var now = DateTime.UtcNow;

            var clone = new PgCrmQuotation
            {
                Id = newId,
                QuoteNumber = allocated.BaseNumber,
                QuotationNumber = fullQuoteNo,
                QuotationSequence = allocated.Sequence,
                QuotationSequenceMonth = allocated.FinancialYear,
                EntityType = source.EntityType,
                EntityId = source.EntityId,
                CustomerId = source.CustomerId,
                DealId = source.DealId,
                QuotationContext = source.QuotationContext,
                ParentQuotationId = newId,
                RevisionNo = 0,
                RevisionCode = revCode,
                RevisionReason = null,
                QuotationStatus = "Open",
                Status = "Open",
                Version = 1,
                CustomerName = source.CustomerName,
                ProjectName = source.ProjectName,
                ProductGroup = source.ProductGroup,
                ProductName = source.ProductName,
                HsnCode = source.HsnCode,
                TtaOrg = source.TtaOrg,
                AccountOwner = actorName,
                SelectedAccountOwner = actorName,
                ItemsJson = source.ItemsJson,
                SubTotal = source.SubTotal,
                DiscountAmount = source.DiscountAmount,
                TaxPercent = source.TaxPercent,
                TaxAmount = source.TaxAmount,
                TotalAmount = source.TotalAmount,
                Currency = source.Currency,
                ValidUntil = source.ValidUntil,
                Notes = source.Notes,
                MetadataJson = source.MetadataJson,
                CreatedBy = actorId,
                CreatedByName = actorName,
                CreatedByEmail = actorEmail,
                CreatedAt = now,
                UpdatedAt = now
            };

            _db.CrmQuotations.Add(clone);

            foreach (var li in sourceItems)
            {
                _db.QuotationLineItems.Add(new PgQuotationLineItem
                {
                    Id = ObjectId.GenerateNewId().ToString(),
                    QuotationId = newId,
                    ProductName = li.ProductName,
                    ProductGroup = li.ProductGroup,
                    Hsn = li.Hsn,
                    Description = li.Description,
                    Quantity = li.Quantity,
                    Unit = li.Unit,
                    UnitPrice = li.UnitPrice,
                    Discount = li.Discount,
                    TaxRate = li.TaxRate,
                    TaxAmount = li.TaxAmount,
                    TotalAmount = li.TotalAmount,
                    LineOrder = li.LineOrder
                });
            }

            _db.QuotationRevisions.Add(new PgQuotationRevision
            {
                Id = ObjectId.GenerateNewId().ToString(),
                QuotationId = newId,
                ParentQuotationId = newId,
                QuotationContext = source.QuotationContext,
                RevisionNo = 0,
                RevisionCode = revCode,
                QuotationNumber = fullQuoteNo,
                TotalAmount = (decimal)source.TotalAmount,
                Status = "Open",
                OwnerId = actorId,
                OwnerName = actorName,
                CreatedBy = actorId,
                CreatedByName = actorName,
                Version = 1,
                CreatedAt = now,
                UpdatedAt = now
            });

            _db.QuotationRevisionAmounts.Add(new PgQuotationRevisionAmount
            {
                Id = ObjectId.GenerateNewId().ToString(),
                QuotationId = newId,
                ParentQuotationId = newId,
                QuotationContext = source.QuotationContext,
                RevisionCode = revCode,
                Amount = (decimal)source.TotalAmount,
                CreatedAt = now,
                UpdatedAt = now
            });

            await _syncService.SyncOnQuotationSavedAsync(clone, token);
            await _db.SaveChangesAsync(token);
            await tx.CommitAsync(token);

            return await MapDtoAsync(clone, token);
        }, ct);
    }

    private static string? GetMetaString(JsonElement? meta, params string[] keys)
    {
        if (meta is not { ValueKind: JsonValueKind.Object } obj) return null;
        foreach (var k in keys)
        {
            if (obj.TryGetProperty(k, out var prop) && prop.ValueKind == JsonValueKind.String)
            {
                var v = prop.GetString();
                if (!string.IsNullOrWhiteSpace(v)) return v.Trim();
            }
        }
        return null;
    }

    private static DateTime? GetMetaDate(JsonElement? meta, params string[] keys)
    {
        var raw = GetMetaString(meta, keys);
        if (string.IsNullOrWhiteSpace(raw)) return null;
        return DateTime.TryParse(raw, out var dt) ? dt : null;
    }

    private async Task<QuotationDto> MapDtoAsync(PgCrmQuotation q, CancellationToken ct)
    {
        var parentId = q.ParentQuotationId ?? q.Id;
        var amounts = await _revAmountService.GetRevisionAmountsAsync(parentId, ct);
        var revisions = await _db.QuotationRevisions.AsNoTracking()
            .Where(x => x.ParentQuotationId == parentId && x.QuotationContext == q.QuotationContext)
            .OrderBy(x => x.RevisionNo)
            .Select(r => new QuotationRevisionDto(
                r.Id, r.QuotationId, r.ParentQuotationId, r.RevisionNo, r.RevisionCode,
                r.RevisionReason, r.QuotationNumber, r.TotalAmount, r.Status,
                r.OwnerId, r.OwnerName, r.CreatedByName, r.ApprovedBy, r.ApprovedAt, r.CreatedAt))
            .ToListAsync(ct);

        var dbLineItems = await _db.QuotationLineItems.AsNoTracking()
            .Where(x => x.QuotationId == q.Id)
            .OrderBy(x => x.LineOrder)
            .Select(li => new QuotationLineItemDto(
                li.ProductName, li.ProductGroup, li.Hsn, li.Description,
                li.Quantity, li.Unit, li.UnitPrice, li.Discount, li.TaxRate))
            .ToListAsync(ct);

        if (dbLineItems.Count == 0 && !string.IsNullOrWhiteSpace(q.ItemsJson))
        {
            try
            {
                var parsed = JsonSerializer.Deserialize<List<CrmQuotationItem>>(q.ItemsJson, JsonOpts);
                if (parsed is { Count: > 0 })
                {
                    dbLineItems = parsed.Select(it => new QuotationLineItemDto(
                        q.ProductName, q.ProductGroup, q.HsnCode, it.Description,
                        (decimal)it.Quantity, "Nos", (decimal)it.UnitPrice, 0m, (decimal)q.TaxPercent
                    )).ToList();
                }
            }
            catch { /* ignore malformed legacy json */ }
        }

        JsonElement? meta = null;
        if (!string.IsNullOrWhiteSpace(q.MetadataJson))
        {
            try { meta = JsonSerializer.Deserialize<JsonElement>(q.MetadataJson, JsonOpts); }
            catch { meta = null; }
        }

        string? leadAccountNo = null;
        string? leadContact = null;
        string? leadEmail = null;
        string? leadAddress = null;
        var leadId = q.CustomerId ?? (string.Equals(q.QuotationContext, "account", StringComparison.OrdinalIgnoreCase) ? q.EntityId : null);
        if (!string.IsNullOrWhiteSpace(leadId))
        {
            var lead = await _db.Leads.AsNoTracking()
                .Where(l => l.Id == leadId && !l.IsDeleted)
                .Select(l => new { l.AccountNumber, l.ContactPerson, l.ContactEmail, l.Address })
                .FirstOrDefaultAsync(ct);
            if (lead is not null)
            {
                leadAccountNo = lead.AccountNumber;
                leadContact = lead.ContactPerson;
                leadEmail = lead.ContactEmail;
                leadAddress = lead.Address;
            }
        }

        return new QuotationDto(
            Id: q.Id,
            _id: q.Id,
            QuotationNumber: q.QuotationNumber,
            QuoteNumber: q.QuoteNumber,
            QuotationSequence: q.QuotationSequence,
            QuotationSequenceMonth: q.QuotationSequenceMonth,
            EntityType: q.EntityType,
            EntityId: q.EntityId,
            CustomerId: q.CustomerId,
            DealId: q.DealId,
            QuotationContext: q.QuotationContext,
            ParentQuotationId: parentId,
            RevisionNo: q.RevisionNo,
            RevisionCode: q.RevisionCode,
            RevisionReason: q.RevisionReason,
            QuotationStatus: q.QuotationStatus,
            Status: q.Status,
            CustomerName: q.CustomerName,
            ProjectName: q.ProjectName,
            ProductGroup: q.ProductGroup,
            ProductName: q.ProductName,
            HsnCode: q.HsnCode,
            TtaOrg: q.TtaOrg,
            AccountOwner: q.AccountOwner,
            SubTotal: (decimal)q.SubTotal,
            DiscountAmount: (decimal)q.DiscountAmount,
            TaxPercent: (decimal)q.TaxPercent,
            TaxAmount: (decimal)q.TaxAmount,
            TotalAmount: (decimal)q.TotalAmount,
            Currency: q.Currency,
            ValidUntil: q.ValidUntil,
            Notes: q.Notes,
            R0Amount: amounts.TryGetValue("R0", out var r0) ? r0 : null,
            R1Amount: amounts.TryGetValue("R1", out var r1) ? r1 : null,
            R2Amount: amounts.TryGetValue("R2", out var r2) ? r2 : null,
            R3Amount: amounts.TryGetValue("R3", out var r3) ? r3 : null,
            QuotationRevisionAmounts: amounts,
            Revisions: revisions,
            Metadata: meta,
            CreatedByName: q.CreatedByName,
            CreatedAt: q.CreatedAt,
            UpdatedAt: q.UpdatedAt,
            LineItems: dbLineItems,
            AccountNumber: GetMetaString(meta, "accountNumber", "AccountNumber") ?? leadAccountNo,
            ContactPerson: GetMetaString(meta, "contactPerson", "ContactPerson") ?? leadContact,
            ContactEmail: GetMetaString(meta, "contactEmail", "ContactEmail", "email", "Email") ?? leadEmail,
            ClientAddress: GetMetaString(meta, "clientAddress", "ClientAddress", "address", "Address") ?? leadAddress,
            QuotationDate: GetMetaDate(meta, "quotationDate", "QuotationDate") ?? q.CreatedAt,
            CustomerRefNo: GetMetaString(meta, "customerRefNo", "CustomerRefNo", "refNo"),
            CustomerRefDate: GetMetaDate(meta, "customerRefDate", "CustomerRefDate", "refDate"),
            DeliveryTerms: GetMetaString(meta, "deliveryTerms", "DeliveryTerms"),
            PaymentTerms: GetMetaString(meta, "paymentTerms", "PaymentTerms"),
            WarrantyTerms: GetMetaString(meta, "warrantyTerms", "WarrantyTerms"),
            RejectionReason: GetMetaString(meta, "rejectionReason", "RejectionReason") ?? q.RevisionReason
        );
    }
}
