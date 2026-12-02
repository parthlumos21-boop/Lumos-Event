using System.Text.Json.Serialization;

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgUserRef
{
    [JsonPropertyName("userId")]
    public string? UserId { get; set; }

    [JsonPropertyName("name")]
    public string? Name { get; set; }

    [JsonPropertyName("email")]
    public string? Email { get; set; }

    [JsonPropertyName("role")]
    public string? Role { get; set; }
}

public class PgLogActivityItem
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("activityType")]
    public string ActivityType { get; set; } = "Other";

    [JsonPropertyName("titleSummary")]
    public string TitleSummary { get; set; } = string.Empty;

    [JsonPropertyName("activityDateTime")]
    public DateTime ActivityDateTime { get; set; } = DateTime.UtcNow;

    [JsonPropertyName("detailedNotes")]
    public string DetailedNotes { get; set; } = string.Empty;

    [JsonPropertyName("createdByLog")]
    public PgUserRef CreatedByLog { get; set; } = new();

    [JsonPropertyName("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class PgNotifyRecipient
{
    [JsonPropertyName("id")]
    public string? Id { get; set; }

    [JsonPropertyName("userId")]
    public string? UserId { get; set; }

    [JsonPropertyName("email")]
    public string? Email { get; set; }

    [JsonPropertyName("name")]
    public string? Name { get; set; }

    [JsonPropertyName("role")]
    public string? Role { get; set; }

    [JsonPropertyName("isNotified")]
    public bool IsNotified { get; set; }

    [JsonPropertyName("notifiedAt")]
    public DateTime? NotifiedAt { get; set; }
}

public class PgFollowUpReminder
{
    [JsonPropertyName("enabled")]
    public bool Enabled { get; set; } = true;

    [JsonPropertyName("reminderBefore")]
    public int ReminderBefore { get; set; } = 15;

    [JsonPropertyName("reminderUnit")]
    public string ReminderUnit { get; set; } = "minutes";

    [JsonPropertyName("reminderAt")]
    public DateTime? ReminderAt { get; set; }

    [JsonPropertyName("isSent")]
    public bool IsSent { get; set; }

    [JsonPropertyName("sentAt")]
    public DateTime? SentAt { get; set; }

    [JsonPropertyName("notifyRecipients")]
    public List<PgNotifyRecipient> NotifyRecipients { get; set; } = new();
}

public class PgFollowUpItem
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("followUpId")]
    public string FollowUpId { get; set; } = string.Empty;

    [JsonPropertyName("followUpDate")]
    public DateTime FollowUpDate { get; set; }

    [JsonPropertyName("followUpTime")]
    public string FollowUpTime { get; set; } = string.Empty;

    [JsonPropertyName("notes")]
    public string Notes { get; set; } = string.Empty;

    [JsonPropertyName("appointmentOwner")]
    public PgUserRef AppointmentOwner { get; set; } = new();

    [JsonPropertyName("assignedTo")]
    public PgUserRef? AssignedTo { get; set; }

    [JsonPropertyName("reminder")]
    public PgFollowUpReminder Reminder { get; set; } = new();

    [JsonPropertyName("status")]
    public string Status { get; set; } = "Pending";

    [JsonPropertyName("createdBy")]
    public PgUserRef CreatedBy { get; set; } = new();

    [JsonPropertyName("completedAt")]
    public DateTime? CompletedAt { get; set; }

    [JsonPropertyName("createdAt")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [JsonPropertyName("updatedAt")]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
