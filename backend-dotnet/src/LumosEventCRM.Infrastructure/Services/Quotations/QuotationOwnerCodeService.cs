using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public interface IQuotationOwnerCodeService
{
    Task<long> ResolveOwnerCodeAsync(string? actorId, CancellationToken ct = default);
}

public class QuotationOwnerCodeService : IQuotationOwnerCodeService
{
    private const long DefaultOwnerCode = 1001;
    private readonly AppDbContext _db;

    public QuotationOwnerCodeService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<long> ResolveOwnerCodeAsync(string? actorId, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(actorId))
            return DefaultOwnerCode;

        var ownerCode = await _db.Users.AsNoTracking()
            .Where(u => u.Id == actorId)
            .Select(u => (long?)u.OwnerCode)
            .FirstOrDefaultAsync(ct);

        return ownerCode is > 0 ? ownerCode.Value : DefaultOwnerCode;
    }
}
