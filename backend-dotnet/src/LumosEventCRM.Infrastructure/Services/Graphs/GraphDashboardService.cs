using LumosEventCRM.Domain.Graphs;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Graphs;

public sealed record DashboardLayoutItemDto(
    string GraphId,
    string Title,
    string DataSource,
    string ChartType,
    string CardSize, // small | medium | large
    int SortOrder);

public sealed record SaveDashboardLayoutItem(string GraphId, string CardSize, int SortOrder);

public sealed record SaveDashboardLayoutRequest(string AudienceUserId, List<SaveDashboardLayoutItem> Items);

public interface IGraphDashboardService
{
    Task<IReadOnlyList<GraphDto>> GetAvailableGraphsAsync(string? search, string? dataSource, string? chartType, CancellationToken ct = default);
    Task<IReadOnlyList<DashboardLayoutItemDto>> GetAdminLayoutAsync(string audienceUserId, CancellationToken ct = default);
    Task<(IReadOnlyList<DashboardLayoutItemDto>? Items, string? Error)> SaveAdminLayoutAsync(SaveDashboardLayoutRequest req, CancellationToken ct = default);
    Task<IReadOnlyList<DashboardLayoutItemDto>> GetEmployeeLayoutAsync(string userId, bool isAdmin, CancellationToken ct = default);
}

public class GraphDashboardService : IGraphDashboardService
{
    private static readonly HashSet<string> AllowedSizes = new(StringComparer.OrdinalIgnoreCase) { "small", "medium", "large" };
    private readonly AppDbContext _db;
    private readonly IGraphService _graphService;

    public GraphDashboardService(AppDbContext db, IGraphService graphService)
    {
        _db = db;
        _graphService = graphService;
    }

    public async Task<IReadOnlyList<GraphDto>> GetAvailableGraphsAsync(
        string? search, string? dataSource, string? chartType, CancellationToken ct = default)
    {
        var all = await _graphService.ListAsync("admin", true, ct);
        return all.Where(g =>
            (string.IsNullOrWhiteSpace(dataSource) || g.DataSource.Equals(dataSource.Trim(), StringComparison.OrdinalIgnoreCase)) &&
            (string.IsNullOrWhiteSpace(chartType) || g.ChartType.Equals(chartType.Trim(), StringComparison.OrdinalIgnoreCase)) &&
            (string.IsNullOrWhiteSpace(search) || g.Title.Contains(search.Trim(), StringComparison.OrdinalIgnoreCase)))
            .ToList();
    }

    public async Task<IReadOnlyList<DashboardLayoutItemDto>> GetAdminLayoutAsync(string audienceUserId, CancellationToken ct = default)
    {
        var target = string.IsNullOrWhiteSpace(audienceUserId) ? "ALL" : audienceUserId.Trim();
        return await QueryLayoutAsync(target, ct);
    }

    public async Task<(IReadOnlyList<DashboardLayoutItemDto>? Items, string? Error)> SaveAdminLayoutAsync(
        SaveDashboardLayoutRequest req, CancellationToken ct = default)
    {
        var target = string.IsNullOrWhiteSpace(req.AudienceUserId) ? "ALL" : req.AudienceUserId.Trim();
        var items = req.Items ?? new List<SaveDashboardLayoutItem>();

        var graphIds = items.Select(i => i.GraphId).Distinct().ToList();
        var validIds = graphIds.Count == 0
            ? new HashSet<string>()
            : (await _db.CrmGraphs.AsNoTracking().Where(g => g.IsActive && graphIds.Contains(g.Id)).Select(g => g.Id).ToListAsync(ct)).ToHashSet();

        await using var tx = await _db.Database.BeginTransactionAsync(ct);
        var existing = await _db.CrmGraphDashboards.Where(d => d.UserId == target).ToListAsync(ct);
        _db.CrmGraphDashboards.RemoveRange(existing);

        var seen = new HashSet<string>();
        var order = 0;
        foreach (var it in items.OrderBy(i => i.SortOrder))
        {
            if (!validIds.Contains(it.GraphId) || !seen.Add(it.GraphId)) continue;
            var size = AllowedSizes.Contains(it.CardSize ?? "") ? it.CardSize!.ToLowerInvariant() : "medium";
            _db.CrmGraphDashboards.Add(new PgCrmGraphDashboard
            {
                Id = Guid.NewGuid().ToString("N"),
                UserId = target,
                GraphId = it.GraphId,
                CardSize = size,
                SortOrder = order++
            });
        }

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return (await QueryLayoutAsync(target, ct), null);
    }

    public async Task<IReadOnlyList<DashboardLayoutItemDto>> GetEmployeeLayoutAsync(string userId, bool isAdmin, CancellationToken ct = default)
    {
        var layout = await QueryLayoutAsync(userId, ct);
        if (layout.Count == 0)
            layout = await QueryLayoutAsync("ALL", ct);

        return layout;
    }

    private async Task<List<DashboardLayoutItemDto>> QueryLayoutAsync(string targetUserId, CancellationToken ct)
    {
        return await (
            from d in _db.CrmGraphDashboards.AsNoTracking()
            join g in _db.CrmGraphs.AsNoTracking() on d.GraphId equals g.Id
            where d.UserId == targetUserId && g.IsActive
            orderby d.SortOrder
            select new DashboardLayoutItemDto(g.Id, g.Title, g.DataSource, g.ChartType, d.CardSize, d.SortOrder)
        ).ToListAsync(ct);
    }
}
