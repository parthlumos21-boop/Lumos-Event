using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LumosEventCRM.Domain.Graphs;

[Table("crm_graphs")]
public class PgCrmGraph
{
    [Key]
    [Column("id")]
    [MaxLength(64)]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Column("title")]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;

    [Column("description")]
    public string? Description { get; set; }

    [Column("data_source")]
    [MaxLength(32)]
    public string DataSource { get; set; } = "leads"; // leads | deals | quotations

    [Column("chart_type")]
    [MaxLength(32)]
    public string ChartType { get; set; } = "bar";

    [Column("config_json", TypeName = "jsonb")]
    public string ConfigJson { get; set; } = "{}";

    [Column("filters_json", TypeName = "jsonb")]
    public string FiltersJson { get; set; } = "[]";

    [Column("visibility_type")]
    [MaxLength(32)]
    public string VisibilityType { get; set; } = "private"; // private | all_employees | selected_employees | admin_only

    [Column("created_by_user_id")]
    [MaxLength(64)]
    public string CreatedByUserId { get; set; } = string.Empty;

    [Column("created_by_name")]
    [MaxLength(160)]
    public string? CreatedByName { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<PgCrmGraphPermission> Permissions { get; set; } = new List<PgCrmGraphPermission>();
}

[Table("crm_graph_permissions")]
public class PgCrmGraphPermission
{
    [Key]
    [Column("id")]
    [MaxLength(64)]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Column("graph_id")]
    [MaxLength(64)]
    public string GraphId { get; set; } = string.Empty;

    [Column("user_id")]
    [MaxLength(64)]
    public string UserId { get; set; } = string.Empty;

    [Column("can_edit")]
    public bool CanEdit { get; set; } = false;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public PgCrmGraph? Graph { get; set; }
}

[Table("crm_graph_dashboard")]
public class PgCrmGraphDashboard
{
    [Key]
    [Column("id")]
    [MaxLength(64)]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Column("user_id")]
    [MaxLength(64)]
    public string UserId { get; set; } = string.Empty;

    [Column("graph_id")]
    [MaxLength(64)]
    public string GraphId { get; set; } = string.Empty;

    [Column("card_size")]
    [MaxLength(16)]
    public string CardSize { get; set; } = "medium"; // small | medium | large

    [Column("sort_order")]
    public int SortOrder { get; set; }
}
