namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgUserTableView
{
    public string Id { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string ModuleKey { get; set; } = "accounts";
    public string ViewScope { get; set; } = "user";
    public string ViewName { get; set; } = string.Empty;
    public string ColumnConfigJson { get; set; } = "{\"columns\":[]}";
    public bool IsDefault { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
