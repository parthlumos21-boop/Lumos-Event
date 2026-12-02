using System.Text;
using LumosEventCRM.DataMigration;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using Microsoft.EntityFrameworkCore;
using MongoDB.Driver;

var mongoUri = Environment.GetEnvironmentVariable("MONGO_URI") ?? "mongodb://127.0.0.1:27017";
var mongoDbName = Environment.GetEnvironmentVariable("MONGO_DB") ?? "LumosEvent";
var pgConn = Environment.GetEnvironmentVariable("ConnectionStrings__PostgreSQL")
    ?? "Host=localhost;Port=5432;Database=lumos_erp;Username=root;Password=root";

var mongoClient = new MongoClient(mongoUri);
var mongoDb = mongoClient.GetDatabase(mongoDbName);

var pgOptions = new DbContextOptionsBuilder<AppDbContext>()
    .UseNpgsql(pgConn)
    .Options;
await using var pgDb = new AppDbContext(pgOptions);

Console.WriteLine($"Starting MongoDB ({mongoDbName}) -> PostgreSQL (lumos_erp) migration...");
var runner = new MigrationRunner(mongoDb, pgDb);
var results = await runner.RunAllAsync();

var sb = new StringBuilder();
sb.AppendLine("# MIGRATION VALIDATION REPORT (`LumosEvent` -> `lumos_erp`)");
sb.AppendLine();
sb.AppendLine($"**Executed At (UTC)**: {DateTime.UtcNow:yyyy-MM-dd HH:mm:ss}Z");
sb.AppendLine();
sb.AppendLine("| Collection / Table | MongoDB Count | PostgreSQL Count | Migrated | Failed | Status |");
sb.AppendLine("|---|---:|---:|---:|---:|---|");

var anyErrors = false;
foreach (var r in results)
{
    var status = r.Failed == 0 && r.MongoCount == r.PgCount ? "PASS" : "CHECK";
    if (status != "PASS") anyErrors = true;
    sb.AppendLine($"| `{r.CollectionName}` | {r.MongoCount} | {r.PgCount} | {r.Migrated} | {r.Failed} | {status} |");
    Console.WriteLine($"  {r.CollectionName,-24} Mongo={r.MongoCount,4}  PG={r.PgCount,4}  Failed={r.Failed}  [{status}]");
    foreach (var err in r.Errors)
    {
        Console.Error.WriteLine("    " + err);
    }
}

var pgTotalDealValue = await pgDb.Deals.SumAsync(x => x.DealValue);
var pgTotalPoValue = await pgDb.Deals.SumAsync(x => x.PoValue);
sb.AppendLine();
sb.AppendLine("## Business Aggregates (PostgreSQL `lumos_erp`)");
sb.AppendLine($"- **Total Users**: {await pgDb.Users.LongCountAsync()}");
sb.AppendLine($"- **Total Guests**: {await pgDb.Guests.LongCountAsync()}");
sb.AppendLine($"- **Total Appointments**: {await pgDb.Appointments.LongCountAsync()}");
sb.AppendLine($"- **Total Accounts (`leads`)**: {await pgDb.Leads.LongCountAsync()}");
sb.AppendLine($"- **Total Deals (`deals`)**: {await pgDb.Deals.LongCountAsync()}");
sb.AppendLine($"- **Total Deal Value**: {pgTotalDealValue:N2}");
sb.AppendLine($"- **Total PO Value**: {pgTotalPoValue:N2}");

var reportPath = Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "backend-dotnet/docs/migration/MIGRATION_VALIDATION_REPORT.md"));
if (Directory.Exists(Path.GetDirectoryName(reportPath)))
{
    await File.WriteAllTextAsync(reportPath, sb.ToString());
    Console.WriteLine($"Validation report written to {reportPath}");
}

Environment.ExitCode = anyErrors ? 1 : 0;
