using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Navigation;

public sealed record NavigationViewDto(
    string Id,
    string TabName,
    string Icon,
    string ModuleKey,
    string PageKey,
    string RoutePath,
    int DisplayPosition,
    bool IsDefault,
    bool IsActive,
    string CreatedBy,
    string CreatedByName,
    string CreatedByEmail,
    IReadOnlyList<string> Roles
);

public sealed record SaveNavigationViewRequest(
    string TabName,
    string? Icon,
    string ModuleKey,
    string PageKey,
    string RoutePath,
    int? DisplayPosition,
    bool? IsActive,
    IReadOnlyList<string>? Roles
);

public sealed record ReorderNavigationItem(string Id, int DisplayPosition);

public interface INavigationViewService
{
    Task<IReadOnlyList<NavigationViewDto>> ListForRoleAsync(string role, CancellationToken ct);
    Task<IReadOnlyList<NavigationViewDto>> ListAllAsync(CancellationToken ct);
    Task<NavigationViewDto> CreateAsync(string userId, string userName, string userEmail, SaveNavigationViewRequest req, CancellationToken ct);
    Task<NavigationViewDto> UpdateAsync(string id, string userId, SaveNavigationViewRequest req, CancellationToken ct);
    Task ReorderAsync(IReadOnlyList<ReorderNavigationItem> items, string userId, CancellationToken ct);
    Task DeleteAsync(string id, CancellationToken ct);
}

public class NavigationViewService : INavigationViewService
{
    private static readonly HashSet<string> AllowedRoutes = new(StringComparer.OrdinalIgnoreCase)
    {
        "/admin/dashboard",
        "/users/dashboard",
        "/admin/crm/dashboard",
        "/user/crm/dashboard",
        "/admin/employees",
        "/admin/guests",
        "/user/guests",
        "/admin/appointment",
        "/user/appointment",
        "/admin/crm/accounts/new",
        "/admin/crm/accounts/my",
        "/admin/crm/accounts/search",
        "/admin/crm/deals/my",
        "/admin/crm/deals/search",
        "/admin/sales/quotations",
        "/user/crm/accounts/new",
        "/user/crm/accounts/my",
        "/user/crm/accounts/search",
        "/user/crm/deals/my",
        "/user/crm/deals/search",
        "/sales/quotations",
        "/admin/graph-studio/dashboard",
        "/user/graph-studio/dashboard"
    };

    private static readonly HashSet<string> AllowedRoles = new(StringComparer.OrdinalIgnoreCase)
    {
        "admin",
        "employee"
    };

    private readonly AppDbContext _db;

    public NavigationViewService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<NavigationViewDto>> ListForRoleAsync(string role, CancellationToken ct)
    {
        await EnsureDefaultSeededAsync(ct);
        var normalizedRole = string.Equals(role?.Trim(), "admin", StringComparison.OrdinalIgnoreCase)
            ? "admin"
            : "employee";

        return await _db.NavigationViews
            .AsNoTracking()
            .Where(v => v.IsActive && v.Roles.Any(r => r.RoleName == normalizedRole || (normalizedRole == "employee" && r.RoleName == "user")))
            .OrderBy(v => v.DisplayPosition)
            .ThenBy(v => v.CreatedAt)
            .Select(v => new NavigationViewDto(
                v.Id,
                v.TabName,
                v.Icon,
                v.ModuleKey,
                v.PageKey,
                v.RoutePath,
                v.DisplayPosition,
                v.IsDefault,
                v.IsActive,
                v.CreatedBy,
                v.CreatedByName,
                v.CreatedByEmail,
                v.Roles.Select(r => r.RoleName).ToList()
            ))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<NavigationViewDto>> ListAllAsync(CancellationToken ct)
    {
        await EnsureDefaultSeededAsync(ct);

        return await _db.NavigationViews
            .AsNoTracking()
            .OrderBy(v => v.DisplayPosition)
            .ThenBy(v => v.CreatedAt)
            .Select(v => new NavigationViewDto(
                v.Id,
                v.TabName,
                v.Icon,
                v.ModuleKey,
                v.PageKey,
                v.RoutePath,
                v.DisplayPosition,
                v.IsDefault,
                v.IsActive,
                v.CreatedBy,
                v.CreatedByName,
                v.CreatedByEmail,
                v.Roles.Select(r => r.RoleName).ToList()
            ))
            .ToListAsync(ct);
    }

    public async Task<NavigationViewDto> CreateAsync(
        string userId,
        string userName,
        string userEmail,
        SaveNavigationViewRequest req,
        CancellationToken ct)
    {
        ValidateRequest(req);

        var maxPos = await _db.NavigationViews.MaxAsync(v => (int?)v.DisplayPosition, ct) ?? 0;
        var now = DateTime.UtcNow;

        var entity = new PgNavigationView
        {
            Id = Guid.NewGuid().ToString("N"),
            TabName = req.TabName.Trim(),
            Icon = string.IsNullOrWhiteSpace(req.Icon) ? "LayoutDashboard" : req.Icon.Trim(),
            ModuleKey = req.ModuleKey.Trim(),
            PageKey = req.PageKey.Trim(),
            RoutePath = req.RoutePath.Trim(),
            DisplayPosition = req.DisplayPosition ?? (maxPos + 1),
            IsDefault = false,
            IsActive = req.IsActive ?? true,
            CreatedBy = userId,
            CreatedByName = userName,
            CreatedByEmail = userEmail,
            UpdatedBy = userId,
            CreatedAt = now,
            UpdatedAt = now
        };

        var roles = NormalizeRoles(req.Roles);
        foreach (var role in roles)
        {
            entity.Roles.Add(new PgNavigationViewRole
            {
                Id = Guid.NewGuid().ToString("N"),
                NavigationViewId = entity.Id,
                RoleName = role
            });
        }

        _db.NavigationViews.Add(entity);
        await _db.SaveChangesAsync(ct);

        return ToDto(entity);
    }

    public async Task<NavigationViewDto> UpdateAsync(
        string id,
        string userId,
        SaveNavigationViewRequest req,
        CancellationToken ct)
    {
        ValidateRequest(req);

        var entity = await _db.NavigationViews
            .Include(v => v.Roles)
            .FirstOrDefaultAsync(v => v.Id == id, ct)
            ?? throw new KeyNotFoundException("Navigation view not found.");

        entity.TabName = req.TabName.Trim();
        entity.Icon = string.IsNullOrWhiteSpace(req.Icon) ? entity.Icon : req.Icon.Trim();
        entity.ModuleKey = req.ModuleKey.Trim();
        entity.PageKey = req.PageKey.Trim();
        entity.RoutePath = req.RoutePath.Trim();
        if (req.DisplayPosition.HasValue) entity.DisplayPosition = req.DisplayPosition.Value;
        if (req.IsActive.HasValue) entity.IsActive = req.IsActive.Value;
        entity.UpdatedBy = userId;
        entity.UpdatedAt = DateTime.UtcNow;

        if (req.Roles is not null)
        {
            var desired = NormalizeRoles(req.Roles);
            _db.NavigationViewRoles.RemoveRange(entity.Roles);
            entity.Roles.Clear();
            foreach (var role in desired)
            {
                entity.Roles.Add(new PgNavigationViewRole
                {
                    Id = Guid.NewGuid().ToString("N"),
                    NavigationViewId = entity.Id,
                    RoleName = role
                });
            }
        }

        await _db.SaveChangesAsync(ct);
        return ToDto(entity);
    }

    public async Task ReorderAsync(IReadOnlyList<ReorderNavigationItem> items, string userId, CancellationToken ct)
    {
        if (items is null || items.Count == 0) return;

        var ids = items.Select(i => i.Id).ToHashSet();
        var entities = await _db.NavigationViews
            .Where(v => ids.Contains(v.Id))
            .ToListAsync(ct);

        var posMap = items.ToDictionary(i => i.Id, i => i.DisplayPosition);
        var now = DateTime.UtcNow;

        foreach (var entity in entities)
        {
            if (posMap.TryGetValue(entity.Id, out var nextPos) && entity.DisplayPosition != nextPos)
            {
                entity.DisplayPosition = nextPos;
                entity.UpdatedBy = userId;
                entity.UpdatedAt = now;
            }
        }

        await _db.SaveChangesAsync(ct);
    }

    public async Task DeleteAsync(string id, CancellationToken ct)
    {
        var entity = await _db.NavigationViews.FirstOrDefaultAsync(v => v.Id == id, ct)
            ?? throw new KeyNotFoundException("Navigation view not found.");

        if (entity.IsDefault)
            throw new InvalidOperationException("Default navigation tabs cannot be deleted.");

        _db.NavigationViews.Remove(entity);
        await _db.SaveChangesAsync(ct);
    }

    private async Task EnsureDefaultSeededAsync(CancellationToken ct)
    {
        if (await _db.NavigationViews.AnyAsync(ct)) return;

        var now = DateTime.UtcNow;
        var adminHome = new PgNavigationView
        {
            Id = "nav_default_home_admin",
            TabName = "Home",
            Icon = "Home",
            ModuleKey = "dashboard",
            PageKey = "admin_dashboard",
            RoutePath = "/admin/dashboard",
            DisplayPosition = 1,
            IsDefault = true,
            IsActive = true,
            CreatedBy = "system",
            CreatedByName = "System",
            CreatedByEmail = "system@lumos.local",
            UpdatedBy = "system",
            CreatedAt = now,
            UpdatedAt = now,
            Roles = new List<PgNavigationViewRole>
            {
                new() { Id = "nvr_home_admin", NavigationViewId = "nav_default_home_admin", RoleName = "admin" }
            }
        };

        var userHome = new PgNavigationView
        {
            Id = "nav_default_home_user",
            TabName = "Home",
            Icon = "Home",
            ModuleKey = "dashboard",
            PageKey = "user_dashboard",
            RoutePath = "/users/dashboard",
            DisplayPosition = 1,
            IsDefault = true,
            IsActive = true,
            CreatedBy = "system",
            CreatedByName = "System",
            CreatedByEmail = "system@lumos.local",
            UpdatedBy = "system",
            CreatedAt = now,
            UpdatedAt = now,
            Roles = new List<PgNavigationViewRole>
            {
                new() { Id = "nvr_home_user", NavigationViewId = "nav_default_home_user", RoleName = "employee" }
            }
        };

        _db.NavigationViews.AddRange(adminHome, userHome);
        await _db.SaveChangesAsync(ct);
    }

    private static void ValidateRequest(SaveNavigationViewRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.TabName))
            throw new ArgumentException("Tab name is required.");
        if (string.IsNullOrWhiteSpace(req.RoutePath) || !AllowedRoutes.Contains(req.RoutePath.Trim()))
            throw new ArgumentException("Selected route is not in the allowed application routes.");
    }

    private static List<string> NormalizeRoles(IReadOnlyList<string>? roles)
    {
        var list = (roles ?? Array.Empty<string>())
            .Select(r => r.Trim().ToLowerInvariant())
            .Select(r => r == "user" ? "employee" : r)
            .Where(r => AllowedRoles.Contains(r))
            .Distinct()
            .ToList();

        if (list.Count == 0) list.Add("admin");
        return list;
    }

    private static NavigationViewDto ToDto(PgNavigationView v) => new(
        v.Id,
        v.TabName,
        v.Icon,
        v.ModuleKey,
        v.PageKey,
        v.RoutePath,
        v.DisplayPosition,
        v.IsDefault,
        v.IsActive,
        v.CreatedBy,
        v.CreatedByName,
        v.CreatedByEmail,
        v.Roles.Select(r => r.RoleName).ToList()
    );
}
