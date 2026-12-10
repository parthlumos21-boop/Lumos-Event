using System.Text.Json;
using LumosEventCRM.Domain.Graphs;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Graphs;

public sealed record SaveGraphRequest(
    string Title,
    string? Description,
    string DataSource,
    string ChartType,
    GraphConfigDto Config,
    List<GraphFilterRule>? Filters,
    string VisibilityType, // private | all_employees | selected_employees | admin_only
    List<string>? SharedUserIds = null);

public sealed record GraphDto(
    string Id,
    string Title,
    string? Description,
    string DataSource,
    string ChartType,
    GraphConfigDto Config,
    List<GraphFilterRule> Filters,
    string VisibilityType,
    List<string> SharedUserIds,
    string CreatedByUserId,
    string? CreatedByName,
    DateTime CreatedAt,
    DateTime UpdatedAt);

public interface IGraphService
{
    Task<IReadOnlyList<GraphDto>> ListAsync(string userId, bool isAdmin, CancellationToken ct = default);
    Task<GraphDto?> GetByIdAsync(string id, string userId, bool isAdmin, CancellationToken ct = default);
    Task<(GraphDto? Graph, string? Error)> CreateAsync(string userId, string? userName, bool isAdmin, SaveGraphRequest req, CancellationToken ct = default);
    Task<(GraphDto? Graph, string? Error, int StatusCode)> UpdateAsync(string id, string userId, bool isAdmin, SaveGraphRequest req, CancellationToken ct = default);
    Task<(bool Success, int StatusCode)> DeleteAsync(string id, string userId, bool isAdmin, CancellationToken ct = default);
}

public class GraphService : IGraphService
{
    private readonly AppDbContext _db;

    public GraphService(AppDbContext db) => _db = db;

    public async Task<IReadOnlyList<GraphDto>> ListAsync(string userId, bool isAdmin, CancellationToken ct = default)
    {
        var query = _db.CrmGraphs
            .AsNoTracking()
            .Include(g => g.Permissions)
            .Where(g => g.IsActive);

        if (!isAdmin)
        {
            query = query.Where(g =>
                g.CreatedByUserId == userId ||
                g.VisibilityType == "all_employees" ||
                (g.VisibilityType == "selected_employees" && g.Permissions.Any(p => p.UserId == userId)));
        }

        var rows = await query.OrderByDescending(g => g.UpdatedAt).ToListAsync(ct);
        return rows.Select(ToDto).ToList();
    }

    public async Task<GraphDto?> GetByIdAsync(string id, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var g = await _db.CrmGraphs
            .AsNoTracking()
            .Include(x => x.Permissions)
            .FirstOrDefaultAsync(x => x.Id == id && x.IsActive, ct);

        if (g == null) return null;
        if (isAdmin || g.CreatedByUserId == userId || g.VisibilityType == "all_employees") return ToDto(g);
        if (g.VisibilityType == "selected_employees" && g.Permissions.Any(p => p.UserId == userId)) return ToDto(g);
        return null;
    }

    public async Task<(GraphDto? Graph, string? Error)> CreateAsync(
        string userId, string? userName, bool isAdmin, SaveGraphRequest req, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(req.Title))
            return (null, "Graph title is required.");

        var vis = NormalizeVisibility(req.VisibilityType, isAdmin);
        var now = DateTime.UtcNow;
        var entity = new PgCrmGraph
        {
            Id = Guid.NewGuid().ToString("N"),
            Title = req.Title.Trim(),
            Description = req.Description?.Trim(),
            DataSource = (req.DataSource ?? "leads").Trim().ToLowerInvariant(),
            ChartType = (req.ChartType ?? "bar").Trim().ToLowerInvariant(),
            ConfigJson = JsonSerializer.Serialize(req.Config),
            FiltersJson = JsonSerializer.Serialize(req.Filters ?? new List<GraphFilterRule>()),
            VisibilityType = vis,
            CreatedByUserId = userId,
            CreatedByName = userName,
            IsActive = true,
            CreatedAt = now,
            UpdatedAt = now
        };

        if (vis == "selected_employees" && req.SharedUserIds != null)
        {
            foreach (var uid in req.SharedUserIds.Where(x => !string.IsNullOrWhiteSpace(x)).Distinct())
                entity.Permissions.Add(new PgCrmGraphPermission { GraphId = entity.Id, UserId = uid });
        }

        _db.CrmGraphs.Add(entity);
        await _db.SaveChangesAsync(ct);
        return (ToDto(entity), null);
    }

    public async Task<(GraphDto? Graph, string? Error, int StatusCode)> UpdateAsync(
        string id, string userId, bool isAdmin, SaveGraphRequest req, CancellationToken ct = default)
    {
        var entity = await _db.CrmGraphs.Include(x => x.Permissions).FirstOrDefaultAsync(x => x.Id == id && x.IsActive, ct);
        if (entity == null) return (null, "Graph not found.", 404);
        if (!isAdmin && entity.CreatedByUserId != userId) return (null, "Forbidden.", 403);
        if (string.IsNullOrWhiteSpace(req.Title)) return (null, "Graph title is required.", 400);

        var vis = NormalizeVisibility(req.VisibilityType, isAdmin);
        entity.Title = req.Title.Trim();
        entity.Description = req.Description?.Trim();
        entity.DataSource = (req.DataSource ?? "leads").Trim().ToLowerInvariant();
        entity.ChartType = (req.ChartType ?? "bar").Trim().ToLowerInvariant();
        entity.ConfigJson = JsonSerializer.Serialize(req.Config);
        entity.FiltersJson = JsonSerializer.Serialize(req.Filters ?? new List<GraphFilterRule>());
        entity.VisibilityType = vis;
        entity.UpdatedAt = DateTime.UtcNow;

        _db.CrmGraphPermissions.RemoveRange(entity.Permissions);
        entity.Permissions.Clear();
        if (vis == "selected_employees" && req.SharedUserIds != null)
        {
            foreach (var uid in req.SharedUserIds.Where(x => !string.IsNullOrWhiteSpace(x)).Distinct())
                entity.Permissions.Add(new PgCrmGraphPermission { GraphId = entity.Id, UserId = uid });
        }

        await _db.SaveChangesAsync(ct);
        return (ToDto(entity), null, 200);
    }

    public async Task<(bool Success, int StatusCode)> DeleteAsync(
        string id, string userId, bool isAdmin, CancellationToken ct = default)
    {
        var entity = await _db.CrmGraphs.FirstOrDefaultAsync(x => x.Id == id && x.IsActive, ct);
        if (entity == null) return (false, 404);
        if (!isAdmin && entity.CreatedByUserId != userId) return (false, 403);

        entity.IsActive = false;
        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return (true, 200);
    }

    private static string NormalizeVisibility(string? v, bool isAdmin)
    {
        if (!isAdmin) return "private";
        return (v ?? "private").Trim().ToLowerInvariant() switch
        {
            "all_employees" => "all_employees",
            "selected_employees" => "selected_employees",
            "admin_only" => "admin_only",
            _ => "private"
        };
    }

    private static GraphDto ToDto(PgCrmGraph g) => new(
        g.Id,
        g.Title,
        g.Description,
        g.DataSource,
        g.ChartType,
        JsonSerializer.Deserialize<GraphConfigDto>(g.ConfigJson) ?? new GraphConfigDto("status", null, null, "count"),
        JsonSerializer.Deserialize<List<GraphFilterRule>>(g.FiltersJson) ?? new List<GraphFilterRule>(),
        g.VisibilityType,
        g.Permissions.Select(p => p.UserId).ToList(),
        g.CreatedByUserId,
        g.CreatedByName,
        g.CreatedAt,
        g.UpdatedAt);
}
