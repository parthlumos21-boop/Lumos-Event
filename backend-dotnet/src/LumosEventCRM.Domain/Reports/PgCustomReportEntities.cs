using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace LumosEventCRM.Domain.Reports;

[Table("crm_custom_reports")]
public class PgCustomReport
{
    [Key]
    [Column("id")]
    [MaxLength(64)]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Column("report_name")]
    [MaxLength(200)]
    public string ReportName { get; set; } = string.Empty;

    [Column("description")]
    public string? Description { get; set; }

    [Column("module_type")]
    [MaxLength(32)]
    public string ModuleType { get; set; } = "accounts"; // accounts | deals | quotations

    [Column("date_field")]
    [MaxLength(64)]
    public string DateField { get; set; } = "createdAt";

    [Column("start_date")]
    public DateOnly? StartDate { get; set; }

    [Column("end_date")]
    public DateOnly? EndDate { get; set; }

    [Column("column_selection_mode")]
    [MaxLength(16)]
    public string ColumnSelectionMode { get; set; } = "all"; // all | custom

    [Column("selected_columns", TypeName = "jsonb")]
    public string SelectedColumnsJson { get; set; } = "[]";

    [Column("owner_filters", TypeName = "jsonb")]
    public string OwnerFiltersJson { get; set; } = "[]";

    [Column("group_filters", TypeName = "jsonb")]
    public string GroupFiltersJson { get; set; } = "[]";

    [Column("visibility_type")]
    [MaxLength(32)]
    public string VisibilityType { get; set; } = "private"; // private | all | selected

    [Column("chart_enabled")]
    public bool ChartEnabled { get; set; } = false;

    [Column("chart_config", TypeName = "jsonb")]
    public string? ChartConfigJson { get; set; }

    [Column("created_by")]
    [MaxLength(64)]
    public string CreatedBy { get; set; } = string.Empty;

    [Column("created_by_name")]
    [MaxLength(160)]
    public string? CreatedByName { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Column("updated_at")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<PgCustomReportShare> Shares { get; set; } = new List<PgCustomReportShare>();
}

[Table("crm_custom_report_shares")]
public class PgCustomReportShare
{
    [Key]
    [Column("id")]
    [MaxLength(64)]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Column("report_id")]
    [MaxLength(64)]
    public string ReportId { get; set; } = string.Empty;

    [Column("share_type")]
    [MaxLength(16)]
    public string ShareType { get; set; } = "user"; // user | group

    [Column("shared_with_id")]
    [MaxLength(64)]
    public string SharedWithId { get; set; } = string.Empty;

    [Column("shared_by")]
    [MaxLength(64)]
    public string SharedBy { get; set; } = string.Empty;

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public PgCustomReport? Report { get; set; }
}

[Table("crm_custom_report_runs")]
public class PgCustomReportRun
{
    [Key]
    [Column("id")]
    [MaxLength(64)]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Column("report_id")]
    [MaxLength(64)]
    public string ReportId { get; set; } = string.Empty;

    [Column("executed_by")]
    [MaxLength(64)]
    public string ExecutedBy { get; set; } = string.Empty;

    [Column("executed_at")]
    public DateTime ExecutedAt { get; set; } = DateTime.UtcNow;

    [Column("execution_status")]
    [MaxLength(32)]
    public string ExecutionStatus { get; set; } = "Success";

    [Column("total_records")]
    public int TotalRecords { get; set; }

    [Column("execution_time_ms")]
    public long ExecutionTimeMs { get; set; }

    [Column("export_type")]
    [MaxLength(16)]
    public string? ExportType { get; set; } // null | pdf | excel
}

[Table("crm_custom_report_audits")]
public class PgCustomReportAudit
{
    [Key]
    [Column("id")]
    [MaxLength(64)]
    public string Id { get; set; } = Guid.NewGuid().ToString("N");

    [Column("report_id")]
    [MaxLength(64)]
    public string ReportId { get; set; } = string.Empty;

    [Column("action")]
    [MaxLength(32)]
    public string Action { get; set; } = string.Empty;

    [Column("changed_by")]
    [MaxLength(64)]
    public string ChangedBy { get; set; } = string.Empty;

    [Column("previous_data", TypeName = "jsonb")]
    public string? PreviousDataJson { get; set; }

    [Column("new_data", TypeName = "jsonb")]
    public string? NewDataJson { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
