namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgNavigationView
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string TabName { get; set; } = string.Empty;
    public string Icon { get; set; } = "LayoutDashboard";
    public string ModuleKey { get; set; } = string.Empty;
    public string PageKey { get; set; } = string.Empty;
    public string RoutePath { get; set; } = string.Empty;
    public int DisplayPosition { get; set; }
    public bool IsDefault { get; set; }
    public bool IsActive { get; set; } = true;
    public string CreatedBy { get; set; } = string.Empty;
    public string CreatedByName { get; set; } = string.Empty;
    public string CreatedByEmail { get; set; } = string.Empty;
    public string UpdatedBy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<PgNavigationViewRole> Roles { get; set; } = new List<PgNavigationViewRole>();
}

public class PgNavigationViewRole
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string NavigationViewId { get; set; } = string.Empty;
    public string RoleName { get; set; } = string.Empty;

    public PgNavigationView? NavigationView { get; set; }
}
