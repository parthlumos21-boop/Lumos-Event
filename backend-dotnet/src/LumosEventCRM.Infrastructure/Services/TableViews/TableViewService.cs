using System.Text.Json;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.TableViews;

public record TableViewColumnDto(string Key, bool Visible, int Order, int? Width = null);

public record TableViewConfigDto(IReadOnlyList<TableViewColumnDto> Columns);

public record TableViewDto(
    string Id,
    string ModuleKey,
    string ViewScope,
    string ViewName,
    TableViewConfigDto ColumnConfig,
    bool IsDefault,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record SaveTableViewRequest(
    string ViewName,
    TableViewConfigDto ColumnConfig,
    bool IsDefault = false
);

public interface ITableViewService
{
    Task<IReadOnlyList<TableViewDto>> ListAsync(string userId, string moduleKey, string viewScope, CancellationToken ct = default);
    Task<TableViewDto> CreateAsync(string userId, string moduleKey, string viewScope, SaveTableViewRequest req, CancellationToken ct = default);
    Task<TableViewDto> UpdateAsync(string id, string userId, string moduleKey, string viewScope, SaveTableViewRequest req, CancellationToken ct = default);
    Task DeleteAsync(string id, string userId, string moduleKey, string viewScope, CancellationToken ct = default);
    Task<TableViewDto> SetDefaultAsync(string id, string userId, string moduleKey, string viewScope, CancellationToken ct = default);
}

public class TableViewService : ITableViewService
{
    private static readonly JsonSerializerOptions JsonOpts = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        PropertyNameCaseInsensitive = true
    };

    private static readonly IReadOnlyDictionary<string, HashSet<string>> ModuleAllowedColumns =
        new Dictionary<string, HashSet<string>>(StringComparer.OrdinalIgnoreCase)
        {
            ["accounts"] = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "accountNumber", "accountName", "verticalName", "accountOwner", "state",
                "accountDate", "accountSource", "customerName", "consultantName", "customerType",
                "inquiryRefNo", "inquiryRefDate", "industryType", "address", "remark",
                "dealDate", "projectName", "dealType", "dealOwner", "expectedClosureDate",
                "productCategory", "dealValue", "poValue", "probability", "pmcName",
                "city", "gstin", "customerRefNo", "customerRefDate", "jobNo",
                "quotationStatus", "orderStatus", "description",
                "contactMobile", "contactEmail", "createdAt", "status", "actions"
            },
            ["deals"] = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "dealNumber", "dealName", "accountName", "accountNumber", "projectName",
                "dealDate", "dealType", "dealOwner", "status", "dealValue", "poValue",
                "probability", "expectedClosureDate", "description", "customerName",
                "contactPerson", "contactMobile", "secondaryPhone", "contactEmail",
                "address", "city", "state", "consultantName", "productCategory",
                "jobNo", "pmcName", "quotationNumber", "quotationOwnerName",
                "quotationStatus", "orderStatus", "gstin", "customerRefNo",
                "customerRefDate", "reasonForLost", "createdByName", "updatedAt", "createdAt"
            }
        };

    private static readonly IReadOnlyDictionary<string, HashSet<string>> ModuleRequiredColumns =
        new Dictionary<string, HashSet<string>>(StringComparer.OrdinalIgnoreCase)
        {
            ["accounts"] = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "accountNumber", "actions"
            },
            ["deals"] = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
            {
                "dealNumber"
            }
        };

    private readonly AppDbContext _db;

    public TableViewService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<TableViewDto>> ListAsync(string userId, string moduleKey, string viewScope, CancellationToken ct = default)
    {
        var mod = NormalizeModule(moduleKey);
        var scope = NormalizeScope(viewScope);

        var rows = await _db.UserTableViews.AsNoTracking()
            .Where(x => x.UserId == userId && x.ModuleKey == mod && x.ViewScope == scope)
            .OrderByDescending(x => x.IsDefault)
            .ThenBy(x => x.ViewName)
            .ToListAsync(ct);

        return rows.Select(r => MapDto(r, mod)).ToList();
    }

    public async Task<TableViewDto> CreateAsync(string userId, string moduleKey, string viewScope, SaveTableViewRequest req, CancellationToken ct = default)
    {
        var mod = NormalizeModule(moduleKey);
        var scope = NormalizeScope(viewScope);
        var cleanName = ValidateViewName(req.ViewName);
        var normalizedConfig = ValidateAndNormalizeConfig(req.ColumnConfig, mod);

        var duplicate = await _db.UserTableViews.AsNoTracking()
            .AnyAsync(x => x.UserId == userId && x.ModuleKey == mod && x.ViewScope == scope && x.ViewName.ToLower() == cleanName.ToLower(), ct);
        if (duplicate)
            throw new InvalidOperationException($"A view named '{cleanName}' already exists.");

        var now = DateTime.UtcNow;
        var entity = new PgUserTableView
        {
            Id = ObjectId.GenerateNewId().ToString(),
            UserId = userId,
            ModuleKey = mod,
            ViewScope = scope,
            ViewName = cleanName,
            ColumnConfigJson = JsonSerializer.Serialize(normalizedConfig, JsonOpts),
            IsDefault = req.IsDefault,
            CreatedAt = now,
            UpdatedAt = now
        };

        await using var tx = await _db.Database.BeginTransactionAsync(ct);
        if (req.IsDefault)
        {
            await UnsetDefaultsAsync(userId, mod, scope, null, ct);
        }

        _db.UserTableViews.Add(entity);
        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return MapDto(entity, mod);
    }

    public async Task<TableViewDto> UpdateAsync(string id, string userId, string moduleKey, string viewScope, SaveTableViewRequest req, CancellationToken ct = default)
    {
        var mod = NormalizeModule(moduleKey);
        var scope = NormalizeScope(viewScope);
        var cleanName = ValidateViewName(req.ViewName);
        var normalizedConfig = ValidateAndNormalizeConfig(req.ColumnConfig, mod);

        var entity = await _db.UserTableViews
            .FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId && x.ModuleKey == mod && x.ViewScope == scope, ct)
            ?? throw new KeyNotFoundException("Custom view not found.");

        var duplicate = await _db.UserTableViews.AsNoTracking()
            .AnyAsync(x => x.Id != id && x.UserId == userId && x.ModuleKey == mod && x.ViewScope == scope && x.ViewName.ToLower() == cleanName.ToLower(), ct);
        if (duplicate)
            throw new InvalidOperationException($"A view named '{cleanName}' already exists.");

        await using var tx = await _db.Database.BeginTransactionAsync(ct);
        if (req.IsDefault)
        {
            await UnsetDefaultsAsync(userId, mod, scope, id, ct);
        }

        entity.ViewName = cleanName;
        entity.ColumnConfigJson = JsonSerializer.Serialize(normalizedConfig, JsonOpts);
        entity.IsDefault = req.IsDefault;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return MapDto(entity, mod);
    }

    public async Task DeleteAsync(string id, string userId, string moduleKey, string viewScope, CancellationToken ct = default)
    {
        var mod = NormalizeModule(moduleKey);
        var scope = NormalizeScope(viewScope);

        var entity = await _db.UserTableViews
            .FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId && x.ModuleKey == mod && x.ViewScope == scope, ct)
            ?? throw new KeyNotFoundException("Custom view not found.");

        _db.UserTableViews.Remove(entity);
        await _db.SaveChangesAsync(ct);
    }

    public async Task<TableViewDto> SetDefaultAsync(string id, string userId, string moduleKey, string viewScope, CancellationToken ct = default)
    {
        var mod = NormalizeModule(moduleKey);
        var scope = NormalizeScope(viewScope);

        var entity = await _db.UserTableViews
            .FirstOrDefaultAsync(x => x.Id == id && x.UserId == userId && x.ModuleKey == mod && x.ViewScope == scope, ct)
            ?? throw new KeyNotFoundException("Custom view not found.");

        await using var tx = await _db.Database.BeginTransactionAsync(ct);
        await UnsetDefaultsAsync(userId, mod, scope, id, ct);
        entity.IsDefault = true;
        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return MapDto(entity, mod);
    }

    private async Task UnsetDefaultsAsync(string userId, string mod, string scope, string? excludeId, CancellationToken ct)
    {
        var defaults = await _db.UserTableViews
            .Where(x => x.UserId == userId && x.ModuleKey == mod && x.ViewScope == scope && x.IsDefault && (excludeId == null || x.Id != excludeId))
            .ToListAsync(ct);
        if (defaults.Count == 0) return;

        var now = DateTime.UtcNow;
        foreach (var d in defaults)
        {
            d.IsDefault = false;
            d.UpdatedAt = now;
        }
        await _db.SaveChangesAsync(ct);
    }

    private static string NormalizeModule(string moduleKey)
    {
        var m = (moduleKey ?? string.Empty).Trim().ToLowerInvariant();
        if (!ModuleAllowedColumns.ContainsKey(m))
            throw new ArgumentException($"Unsupported module '{moduleKey}'.");
        return m;
    }

    private static string NormalizeScope(string viewScope)
    {
        var s = (viewScope ?? string.Empty).Trim().ToLowerInvariant();
        return s == "admin" ? "admin" : "user";
    }

    private static string ValidateViewName(string? viewName)
    {
        var clean = (viewName ?? string.Empty).Trim();
        if (string.IsNullOrWhiteSpace(clean))
            throw new ArgumentException("View name is required.");
        if (clean.Length > 100)
            throw new ArgumentException("View name cannot exceed 100 characters.");
        return clean;
    }

    private static TableViewConfigDto ValidateAndNormalizeConfig(TableViewConfigDto? config, string moduleKey)
    {
        var allowed = ModuleAllowedColumns[moduleKey];
        var required = ModuleRequiredColumns.TryGetValue(moduleKey, out var reqSet)
            ? reqSet
            : new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        var inputCols = config?.Columns ?? Array.Empty<TableViewColumnDto>();
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var list = new List<TableViewColumnDto>();

        int orderCounter = 1;
        foreach (var col in inputCols.OrderBy(c => c.Order))
        {
            var key = (col.Key ?? string.Empty).Trim();
            if (!allowed.Contains(key) || !seen.Add(key))
                continue;

            var visible = required.Contains(key) || col.Visible;
            int? width = col.Width.HasValue ? Math.Clamp(col.Width.Value, 60, 600) : null;
            list.Add(new TableViewColumnDto(key, visible, orderCounter++, width));
        }

        foreach (var reqKey in required)
        {
            if (seen.Add(reqKey))
                list.Add(new TableViewColumnDto(reqKey, true, orderCounter++, null));
        }

        if (list.All(c => !c.Visible))
            throw new ArgumentException("At least one column must be visible.");

        return new TableViewConfigDto(list);
    }

    private static TableViewDto MapDto(PgUserTableView row, string moduleKey)
    {
        TableViewConfigDto? parsed = null;
        try
        {
            parsed = JsonSerializer.Deserialize<TableViewConfigDto>(row.ColumnConfigJson, JsonOpts);
        }
        catch
        {
            parsed = null;
        }

        var allowed = ModuleAllowedColumns[moduleKey];
        var safeCols = (parsed?.Columns ?? Array.Empty<TableViewColumnDto>())
            .Where(c => allowed.Contains(c.Key))
            .OrderBy(c => c.Order)
            .ToList();

        return new TableViewDto(
            row.Id,
            row.ModuleKey,
            row.ViewScope,
            row.ViewName,
            new TableViewConfigDto(safeCols),
            row.IsDefault,
            row.CreatedAt,
            row.UpdatedAt
        );
    }
}
