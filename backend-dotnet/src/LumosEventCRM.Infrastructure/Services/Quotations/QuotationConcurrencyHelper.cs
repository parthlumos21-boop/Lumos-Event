using System.Data;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Npgsql;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public static class QuotationConcurrencyHelper
{
    public static async Task AcquireQuotationRowLockAsync(AppDbContext db, string quotationId, CancellationToken ct)
    {
        var conn = db.Database.GetDbConnection();
        if (conn.State != ConnectionState.Open)
            await conn.OpenAsync(ct);

        await using var cmd = conn.CreateCommand();
        cmd.Transaction = db.Database.CurrentTransaction?.GetDbTransaction();
        cmd.CommandText = "SELECT id FROM crm_quotations WHERE id = @id FOR UPDATE";
        var p = cmd.CreateParameter();
        p.ParameterName = "@id";
        p.Value = quotationId;
        cmd.Parameters.Add(p);
        await cmd.ExecuteScalarAsync(ct);
    }

    public static async Task<T> ExecuteWithDeadlockRetryAsync<T>(
        Func<CancellationToken, Task<T>> operation,
        CancellationToken ct,
        int maxAttempts = 3)
    {
        for (var attempt = 1; ; attempt++)
        {
            try
            {
                return await operation(ct);
            }
            catch (PostgresException ex) when (attempt < maxAttempts && (ex.SqlState == "40P01" || ex.SqlState == "40001"))
            {
                await Task.Delay(TimeSpan.FromMilliseconds(35 * attempt), ct);
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException pg && pg.SqlState == "23505")
            {
                throw new InvalidOperationException("Concurrent modification detected: duplicate revision or quotation number.", ex);
            }
            catch (DbUpdateConcurrencyException ex)
            {
                throw new InvalidOperationException("The quotation was modified concurrently by another user. Please refresh and try again.", ex);
            }
        }
    }
}
