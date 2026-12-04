namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgRemark
{
    public string Id { get; set; } = string.Empty;
    public string? AccountId { get; set; }
    public string? DealId { get; set; }
    public string RelatedEntityId { get; set; } = string.Empty;
    public string RelatedEntityType { get; set; } = "account";
    public string Category { get; set; } = "general";
    public string Content { get; set; } = string.Empty;
    public string? StartTime { get; set; }
    public string? EndTime { get; set; }
    public int? CallDurationMinutes { get; set; }
    public DateTime? RemarkDate { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class PgRemarkReminder
{
    public string Id { get; set; } = string.Empty;
    public string RemarkId { get; set; } = string.Empty;
    public string? AccountId { get; set; }
    public string? DealId { get; set; }
    public DateTime ReminderDate { get; set; }
    public string ReminderTime { get; set; } = "09:00";
    public string ReminderAction { get; set; } = "Follow Up";
    public string ReminderPriority { get; set; } = "Medium";
    public string? AssignedUserId { get; set; }
    public string? AssignedToType { get; set; }
    public string? AssignedGroup { get; set; }
    public string? ReminderNote { get; set; }
    public bool IsCompleted { get; set; }
    public string CreatedBy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
