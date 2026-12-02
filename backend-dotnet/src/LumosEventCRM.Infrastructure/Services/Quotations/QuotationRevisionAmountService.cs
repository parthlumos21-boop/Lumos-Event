using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public interface IQuotationRevisionAmountService
{
    Task UpsertRevisionAmountAsync(
        string quotationId,
        string parentQuotationId,
        string quotationContext,
        string revisionCode,
        decimal amount,
        CancellationToken ct = default);

    Task<Dictionary<string, decimal>> GetRevisionAmountsAsync(
        string parentQuotationId,
        CancellationToken ct = default);
}

public class QuotationRevisionAmountService : IQuotationRevisionAmountService
{
    private readonly AppDbContext _db;

    public QuotationRevisionAmountService(AppDbContext db)
    {
        _db = db;
    }

    public async Task UpsertRevisionAmountAsync(
        string quotationId,
        string parentQuotationId,
        string quotationContext,
        string revisionCode,
        decimal amount,
        CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;
        var existing = await _db.QuotationRevisionAmounts
            .FirstOrDefaultAsync(x => x.ParentQuotationId == parentQuotationId && x.RevisionCode == revisionCode, ct);

        if (existing is not null)
        {
            existing.QuotationId = quotationId;
            existing.Amount = amount;
            existing.UpdatedAt = now;
        }
        else
        {
            _db.QuotationRevisionAmounts.Add(new PgQuotationRevisionAmount
            {
                Id = ObjectId.GenerateNewId().ToString(),
                QuotationId = quotationId,
                ParentQuotationId = parentQuotationId,
                QuotationContext = quotationContext,
                RevisionCode = revisionCode,
                Amount = amount,
                CreatedAt = now,
                UpdatedAt = now
            });
        }
    }

    public async Task<Dictionary<string, decimal>> GetRevisionAmountsAsync(
        string parentQuotationId,
        CancellationToken ct = default)
    {
        var rows = await _db.QuotationRevisionAmounts.AsNoTracking()
            .Where(x => x.ParentQuotationId == parentQuotationId)
            .OrderBy(x => x.RevisionCode)
            .ToListAsync(ct);

        return rows.ToDictionary(x => x.RevisionCode, x => x.Amount);
    }
}
