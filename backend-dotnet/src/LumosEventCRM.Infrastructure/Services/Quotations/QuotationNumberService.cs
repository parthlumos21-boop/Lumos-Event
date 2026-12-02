using System.Data;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public interface IQuotationNumberService
{
    Task<(string BaseNumber, long Sequence, int FinancialYear)> AllocateBaseNumberAsync(
        DateTime referenceDate,
        long ownerCode,
        CancellationToken ct = default);
}

public class QuotationNumberService : IQuotationNumberService
{
    private readonly AppDbContext _db;
    private readonly IFinancialYearService _fyService;

    public QuotationNumberService(AppDbContext db, IFinancialYearService fyService)
    {
        _db = db;
        _fyService = fyService;
    }

    public async Task<(string BaseNumber, long Sequence, int FinancialYear)> AllocateBaseNumberAsync(
        DateTime referenceDate,
        long ownerCode,
        CancellationToken ct = default)
    {
        var fy = _fyService.GetFinancialYear(referenceDate);
        var counterId = ObjectId.GenerateNewId().ToString();

        var conn = _db.Database.GetDbConnection();
        if (conn.State != ConnectionState.Open)
            await conn.OpenAsync(ct);

        await using var cmd = conn.CreateCommand();
        cmd.Transaction = _db.Database.CurrentTransaction?.GetDbTransaction();
        cmd.CommandText = @"
INSERT INTO quotation_number_counters (id, financial_year, sequence, created_at, updated_at)
VALUES (@id, @fy, 1, NOW(), NOW())
ON CONFLICT (financial_year)
DO UPDATE SET sequence = quotation_number_counters.sequence + 1, updated_at = NOW()
RETURNING sequence;";

        var pId = cmd.CreateParameter();
        pId.ParameterName = "@id";
        pId.Value = counterId;
        cmd.Parameters.Add(pId);

        var pFy = cmd.CreateParameter();
        pFy.ParameterName = "@fy";
        pFy.Value = fy;
        cmd.Parameters.Add(pFy);

        var result = await cmd.ExecuteScalarAsync(ct);
        var sequence = Convert.ToInt64(result);
        var baseNumber = $"SSIPL/{fy}/{sequence:D5}-{ownerCode}";

        return (baseNumber, sequence, fy);
    }
}
