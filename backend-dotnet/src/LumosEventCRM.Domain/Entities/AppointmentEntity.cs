using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace LumosEventCRM.Domain.Entities;

[BsonIgnoreExtraElements]
public class AppointmentLogActivityItem
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = ObjectId.GenerateNewId().ToString();

    [BsonElement("activityType")]
    public string ActivityType { get; set; } = "Other";

    [BsonElement("titleSummary")]
    public string TitleSummary { get; set; } = string.Empty;

    [BsonElement("activityDateTime")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime ActivityDateTime { get; set; } = DateTime.UtcNow;

    [BsonElement("detailedNotes")]
    public string DetailedNotes { get; set; } = string.Empty;

    [BsonElement("createdByLog")]
    public UserRefInfo CreatedByLog { get; set; } = new();

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[BsonIgnoreExtraElements]
public class FollowUpNotifyRecipient
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    [BsonIgnoreIfNull]
    public string? Id { get; set; }
    [BsonElement("userId")]
    [BsonIgnoreIfNull]
    public BsonValue? UserId { get; set; }

    [BsonElement("email")]
    [BsonIgnoreIfNull]
    public string? Email { get; set; }

    [BsonElement("name")]
    [BsonIgnoreIfNull]
    public string? Name { get; set; }

    [BsonElement("role")]
    [BsonIgnoreIfNull]
    public string? Role { get; set; }

    [BsonElement("isNotified")]
    public bool IsNotified { get; set; }

    [BsonElement("notifiedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? NotifiedAt { get; set; }
}

[BsonIgnoreExtraElements]
public class FollowUpReminderInfo
{
    [BsonElement("enabled")]
    public bool Enabled { get; set; } = true;

    [BsonElement("reminderBefore")]
    public int ReminderBefore { get; set; } = 15;

    [BsonElement("reminderUnit")]
    public string ReminderUnit { get; set; } = "minutes";

    [BsonElement("reminderAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? ReminderAt { get; set; }

    [BsonElement("isSent")]
    public bool IsSent { get; set; }

    [BsonElement("sentAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? SentAt { get; set; }

    [BsonElement("notifyRecipients")]
    public List<FollowUpNotifyRecipient> NotifyRecipients { get; set; } = new();
}

[BsonIgnoreExtraElements]
public class AppointmentFollowUpItem
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = ObjectId.GenerateNewId().ToString();

    [BsonElement("followUpId")]
    public string FollowUpId { get; set; } = $"flw_{ObjectId.GenerateNewId()}";

    [BsonElement("followUpDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime FollowUpDate { get; set; }

    [BsonElement("followUpTime")]
    public string FollowUpTime { get; set; } = string.Empty;

    [BsonElement("notes")]
    public string Notes { get; set; } = string.Empty;

    [BsonElement("appointmentOwner")]
    public UserRefInfo AppointmentOwner { get; set; } = new();

    [BsonElement("assignedTo")]
    [BsonIgnoreIfNull]
    public UserRefInfo? AssignedTo { get; set; }

    [BsonElement("reminder")]
    public FollowUpReminderInfo Reminder { get; set; } = new();

    [BsonElement("status")]
    public string Status { get; set; } = "Pending";

    [BsonElement("createdBy")]
    public UserRefInfo CreatedBy { get; set; } = new();

    [BsonElement("completedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? CompletedAt { get; set; }

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class AppointmentEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("srNo")]
    public string SrNo { get; set; } = string.Empty;

    [BsonElement("clientName")]
    public string ClientName { get; set; } = string.Empty;

    [BsonElement("location")]
    public string Location { get; set; } = string.Empty;

    [BsonElement("contact")]
    public string Contact { get; set; } = string.Empty;

    [BsonElement("reference")]
    public string Reference { get; set; } = "Walk-in Client";

    [BsonElement("referenceName")]
    public string ReferenceName { get; set; } = string.Empty;

    [BsonElement("internalReference")]
    public string InternalReference { get; set; } = string.Empty;

    [BsonElement("requirements")]
    public string Requirements { get; set; } = string.Empty;

    [BsonElement("appointmentDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime AppointmentDate { get; set; }

    [BsonElement("appointmentTime")]
    public string AppointmentTime { get; set; } = string.Empty;

    [BsonElement("remark")]
    public string Remark { get; set; } = string.Empty;

    [BsonElement("status")]
    public string Status { get; set; } = "Scheduled";

    [BsonElement("createdBy")]
    public UserRefInfo CreatedBy { get; set; } = new() { Name = "Staff", Role = "employee" };

    [BsonElement("updatedBy")]
    [BsonIgnoreIfNull]
    public UserRefInfo? UpdatedBy { get; set; }

    [BsonElement("logactivity")]
    public List<AppointmentLogActivityItem> LogActivity { get; set; } = new();

    [BsonElement("followUps")]
    public List<AppointmentFollowUpItem> FollowUps { get; set; } = new();

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [BsonExtraElements]
    public BsonDocument? ExtraElements { get; set; }
}
