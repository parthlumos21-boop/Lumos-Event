using System.Diagnostics;
using System.Text.Json;
using LumosEventCRM.Domain.Reports;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Services.Reports.QueryProviders;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Reports;

public interface ICustomReportService
{
    Task<IReadOnlyList<ReportSummaryDto>> ListAdminAsync(CancellationToken ct = default);
    Task<IReadOnlyList<ReportSummaryDto>> ListSharedForUserAsync(string userId, CancellationToken ct = default);
    Task<ReportSummaryDto?> GetAccessibleByIdAsync(string id, string userId, bool isAdmin, CancellationToken ct = default);
    Task<(ReportSummaryDto? Report, string? Error)> CreateAsync(string userId, string? userName, SaveReportRequest req, CancellationToken ct = default);
    Task<(ReportSummaryDto? Report, string? Error, int StatusCode)> UpdateAsync(string id, string userId, SaveReportRequest req, CancellationToken ct = default);
    Task<bool> DeleteAsync(string id, string userId, CancellationToken ct = default);
    Task<ReportExecutionResult> PreviewAsync(string userId, bool isAdmin, ReportPreviewRequest req, CancellationToken ct = default);
    Task<(ReportExecutionResult? Result, ReportSummaryDto? Report, int StatusCode)> RunSavedAsync(string id, string userId, bool isAdmin, int page, int pageSize, string? exportType, CancellationToken ct = default);
    Task<IReadOnlyList<ReportOptionDto>> GetOwnersAsync(CancellationToken ct = default);
    Task<IReadOnlyList<ReportOptionDto>> GetGroupsAsync(CancellationToken ct = default);
}

public class CustomReportService : ICustomReportService
{
    private static readonly HashSet<string> AllowedModules = new(StringComparer.OrdinalIgnoreCase)
    {
        "accounts", "deals", "quotations", "all"
    };

    private readonly AppDbContext _db;
    private readonly IReadOnlyDictionary<string, IReportQueryProvider> _providers;
    private readonly IAllModulesReportService _allModules;

    public CustomReportService(
        AppDbContext db,
        IEnumerable<IReportQueryProvider> providers,
        IAllModulesReportService allModules)
    {
        _db = db;
        _providers = providers.ToDictionary(p => p.ModuleType, StringComparer.OrdinalIgnoreCase);
        _allModules = allModules;
    }

    public async Task<IReadOnlyList<ReportSummaryDto>> ListAdminAsync(CancellationToken ct = default)
    {
        var rows = await _db.CustomReports
            .AsNoTracking()
            .Include(r => r.Shares)
            .Where(r => r.IsActive)
            .OrderByDescending(r => r.UpdatedAt)
            .ToListAsync(ct);

        return rows.Select(ToDto).ToList();
    }

    public async Task<IReadOnlyList<ReportSummaryDto>> ListSharedForUserAsync(string userId, CancellationToken ct = default)
    {
        var userGroupIds = await _db.UserGroupMembers
            .AsNoTracking()
            .Where(m => m.UserId == userId && m.Status == "Active")
            .Select(m => m.GroupId)
            .ToListAsync(ct);

        var rows = await _db.CustomReports
            .AsNoTracking()
            .Include(r => r.Shares)
            .Where(r => r.IsActive && (
                r.VisibilityType == "all" ||
                (r.VisibilityType == "selected" && r.Shares.Any(s =>
                    (s.ShareType == "user" && s.SharedWithId == userId) ||
                    (s.ShareType == "group" && userGroupIds.Contains(s.SharedWithId))))))
            .OrderByDescending(r => r.UpdatedAt)
            .ToListAsync(ct);

        return rows.Select(ToDto).ToList();
    }

    public async Task<ReportSummaryDto?> GetAccessibleByIdAsync(string id, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var report = await _db.CustomReports
            .AsNoTracking()
            .Include(r => r.Shares)
            .FirstOrDefaultAsync(r => r.Id == id && r.IsActive, ct);

        if (report == null) return null;
        if (isAdmin) return ToDto(report);

        if (report.VisibilityType == "all") return ToDto(report);
        if (report.VisibilityType == "private") return null;

        var hasUserShare = report.Shares.Any(s => s.ShareType == "user" && s.SharedWithId == userId);
        if (hasUserShare) return ToDto(report);

        var groupShareIds = report.Shares.Where(s => s.ShareType == "group").Select(s => s.SharedWithId).ToList();
        if (groupShareIds.Count == 0) return null;

        var inGroup = await _db.UserGroupMembers
            .AsNoTracking()
            .AnyAsync(m => m.UserId == userId && m.Status == "Active" && groupShareIds.Contains(m.GroupId), ct);

        return inGroup ? ToDto(report) : null;
    }

    public async Task<(ReportSummaryDto? Report, string? Error)> CreateAsync(
        string userId, string? userName, SaveReportRequest req, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(req.ReportName))
            return (null, "Report name is required.");

        var module = (req.ModuleType ?? string.Empty).Trim().ToLowerInvariant();
        if (!AllowedModules.Contains(module))
            return (null, "Invalid moduleType. Allowed: accounts, deals, quotations.");

        var now = DateTime.UtcNow;
        var entity = new PgCustomReport
        {
            Id = Guid.NewGuid().ToString("N"),
            ReportName = req.ReportName.Trim(),
            Description = req.Description?.Trim(),
            ModuleType = module,
            DateField = string.IsNullOrWhiteSpace(req.DateField) ? "createdAt" : req.DateField.Trim(),
            StartDate = req.StartDate,
            EndDate = req.EndDate,
            ColumnSelectionMode = string.Equals(req.ColumnSelectionMode, "custom", StringComparison.OrdinalIgnoreCase) ? "custom" : "all",
            SelectedColumnsJson = JsonSerializer.Serialize(req.SelectedColumns ?? new List<string>()),
            OwnerFiltersJson = JsonSerializer.Serialize(req.OwnerFilters ?? new List<string>()),
            GroupFiltersJson = JsonSerializer.Serialize(req.GroupFilters ?? new List<string>()),
            VisibilityType = NormalizeVisibility(req.VisibilityType),
            ChartEnabled = req.ChartEnabled,
            ChartConfigJson = req.ChartConfig != null ? JsonSerializer.Serialize(req.ChartConfig) : null,
            CreatedBy = userId,
            CreatedByName = userName,
            IsActive = true,
            CreatedAt = now,
            UpdatedAt = now
        };

        ApplyShares(entity, userId, req.SharedUserIds, req.SharedGroupIds);
        _db.CustomReports.Add(entity);
        _db.CustomReportAudits.Add(new PgCustomReportAudit
        {
            ReportId = entity.Id,
            Action = "Created",
            ChangedBy = userId,
            NewDataJson = JsonSerializer.Serialize(new { entity.ReportName, entity.ModuleType, entity.VisibilityType }),
            CreatedAt = now
        });

        await _db.SaveChangesAsync(ct);
        return (ToDto(entity), null);
    }

    public async Task<(ReportSummaryDto? Report, string? Error, int StatusCode)> UpdateAsync(
        string id, string userId, SaveReportRequest req, CancellationToken ct = default)
    {
        var entity = await _db.CustomReports.Include(r => r.Shares).FirstOrDefaultAsync(r => r.Id == id && r.IsActive, ct);
        if (entity == null) return (null, "Report not found.", 404);

        if (string.IsNullOrWhiteSpace(req.ReportName))
            return (null, "Report name is required.", 400);

        var module = (req.ModuleType ?? string.Empty).Trim().ToLowerInvariant();
        if (!AllowedModules.Contains(module))
            return (null, "Invalid moduleType.", 400);

        var prev = JsonSerializer.Serialize(new { entity.ReportName, entity.ModuleType, entity.VisibilityType });

        entity.ReportName = req.ReportName.Trim();
        entity.Description = req.Description?.Trim();
        entity.ModuleType = module;
        entity.DateField = string.IsNullOrWhiteSpace(req.DateField) ? "createdAt" : req.DateField.Trim();
        entity.StartDate = req.StartDate;
        entity.EndDate = req.EndDate;
        entity.ColumnSelectionMode = string.Equals(req.ColumnSelectionMode, "custom", StringComparison.OrdinalIgnoreCase) ? "custom" : "all";
        entity.SelectedColumnsJson = JsonSerializer.Serialize(req.SelectedColumns ?? new List<string>());
        entity.OwnerFiltersJson = JsonSerializer.Serialize(req.OwnerFilters ?? new List<string>());
        entity.GroupFiltersJson = JsonSerializer.Serialize(req.GroupFilters ?? new List<string>());
        entity.VisibilityType = NormalizeVisibility(req.VisibilityType);
        entity.ChartEnabled = req.ChartEnabled;
        entity.ChartConfigJson = req.ChartConfig != null ? JsonSerializer.Serialize(req.ChartConfig) : null;
        entity.UpdatedAt = DateTime.UtcNow;

        _db.CustomReportShares.RemoveRange(entity.Shares);
        entity.Shares.Clear();
        ApplyShares(entity, userId, req.SharedUserIds, req.SharedGroupIds);

        _db.CustomReportAudits.Add(new PgCustomReportAudit
        {
            ReportId = entity.Id,
            Action = "Updated",
            ChangedBy = userId,
            PreviousDataJson = prev,
            NewDataJson = JsonSerializer.Serialize(new { entity.ReportName, entity.ModuleType, entity.VisibilityType }),
            CreatedAt = DateTime.UtcNow
        });

        await _db.SaveChangesAsync(ct);
        return (ToDto(entity), null, 200);
    }

    public async Task<bool> DeleteAsync(string id, string userId, CancellationToken ct = default)
    {
        var entity = await _db.CustomReports.FirstOrDefaultAsync(r => r.Id == id && r.IsActive, ct);
        if (entity == null) return false;

        entity.IsActive = false;
        entity.UpdatedAt = DateTime.UtcNow;
        _db.CustomReportAudits.Add(new PgCustomReportAudit
        {
            ReportId = entity.Id,
            Action = "Deleted",
            ChangedBy = userId,
            CreatedAt = DateTime.UtcNow
        });

        await _db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<ReportExecutionResult> PreviewAsync(
        string userId, bool isAdmin, ReportPreviewRequest req, CancellationToken ct = default)
    {
        var module = (req.ModuleType ?? "accounts").Trim().ToLowerInvariant();

        IReadOnlyList<string>? groupOwnerIds = null;
        if (req.GroupFilters is { Count: > 0 })
        {
            var gIds = req.GroupFilters.Where(g => !string.IsNullOrWhiteSpace(g)).ToList();
            if (gIds.Count > 0)
            {
                groupOwnerIds = await _db.UserGroupMembers
                    .AsNoTracking()
                    .Where(m => m.Status == "Active" && gIds.Contains(m.GroupId))
                    .Select(m => m.UserId)
                    .Distinct()
                    .ToListAsync(ct);
            }
        }

        if (module == "all")
            return await _allModules.ExecuteAsync(userId, isAdmin, req, groupOwnerIds, ct);

        if (!_providers.TryGetValue(module, out var provider))
            return new ReportExecutionResult(Array.Empty<ReportColumnDef>(), Array.Empty<Dictionary<string, object?>>(), 0, 1, req.PageSize);

        return await provider.ExecuteAsync(userId, isAdmin, req, groupOwnerIds, ct);
    }

    public async Task<(ReportExecutionResult? Result, ReportSummaryDto? Report, int StatusCode)> RunSavedAsync(
        string id, string userId, bool isAdmin, int page, int pageSize, string? exportType, CancellationToken ct = default)
    {
        var report = await GetAccessibleByIdAsync(id, userId, isAdmin, ct);
        if (report == null) return (null, null, 404);

        var sw = Stopwatch.StartNew();
        var req = new ReportPreviewRequest(
            report.ModuleType,
            report.DateField,
            report.StartDate,
            report.EndDate,
            report.ColumnSelectionMode,
            report.SelectedColumns,
            report.OwnerFilters,
            report.GroupFilters,
            page,
            pageSize);

        var result = await PreviewAsync(userId, isAdmin, req, ct);
        sw.Stop();

        _db.CustomReportRuns.Add(new PgCustomReportRun
        {
            ReportId = report.Id,
            ExecutedBy = userId,
            ExecutedAt = DateTime.UtcNow,
            ExecutionStatus = "Success",
            TotalRecords = result.TotalRecords,
            ExecutionTimeMs = sw.ElapsedMilliseconds,
            ExportType = exportType
        });
        await _db.SaveChangesAsync(ct);

        return (result, report, 200);
    }

    public async Task<IReadOnlyList<ReportOptionDto>> GetOwnersAsync(CancellationToken ct = default) =>
        await _db.Users.AsNoTracking()
            .OrderBy(u => u.Name)
            .Select(u => new ReportOptionDto(u.Id, u.Name, u.Email))
            .ToListAsync(ct);

    public async Task<IReadOnlyList<ReportOptionDto>> GetGroupsAsync(CancellationToken ct = default) =>
        await _db.UserGroups.AsNoTracking()
            .Where(g => g.Status == "Active")
            .OrderBy(g => g.GroupName)
            .Select(g => new ReportOptionDto(g.Id, g.GroupName, null))
            .ToListAsync(ct);

    private static string NormalizeVisibility(string? v) =>
        (v ?? "private").Trim().ToLowerInvariant() switch
        {
            "all" => "all",
            "selected" => "selected",
            _ => "private"
        };

    private static void ApplyShares(PgCustomReport entity, string userId, List<string>? userIds, List<string>? groupIds)
    {
        if (entity.VisibilityType != "selected") return;
        foreach (var uid in (userIds ?? Enumerable.Empty<string>()).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct())
        {
            entity.Shares.Add(new PgCustomReportShare { ReportId = entity.Id, ShareType = "user", SharedWithId = uid, SharedBy = userId });
        }
        foreach (var gid in (groupIds ?? Enumerable.Empty<string>()).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct())
        {
            entity.Shares.Add(new PgCustomReportShare { ReportId = entity.Id, ShareType = "group", SharedWithId = gid, SharedBy = userId });
        }
    }

    private static ReportSummaryDto ToDto(PgCustomReport r) => new(
        r.Id,
        r.ReportName,
        r.Description,
        r.ModuleType,
        r.DateField,
        r.StartDate,
        r.EndDate,
        r.ColumnSelectionMode,
        DeserializeList(r.SelectedColumnsJson),
        DeserializeList(r.OwnerFiltersJson),
        DeserializeList(r.GroupFiltersJson),
        r.VisibilityType,
        r.Shares.Where(s => s.ShareType == "user").Select(s => s.SharedWithId).ToList(),
        r.Shares.Where(s => s.ShareType == "group").Select(s => s.SharedWithId).ToList(),
        r.CreatedBy,
        r.CreatedByName,
        r.CreatedAt,
        r.UpdatedAt,
        r.ChartEnabled,
        DeserializeChartConfig(r.ChartConfigJson));

    private static ReportChartConfig? DeserializeChartConfig(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try { return JsonSerializer.Deserialize<ReportChartConfig>(json); }
        catch { return null; }
    }

    private static List<string> DeserializeList(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<string>();
        try { return JsonSerializer.Deserialize<List<string>>(json) ?? new List<string>(); }
        catch { return new List<string>(); }
    }
}
