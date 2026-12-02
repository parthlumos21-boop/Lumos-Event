namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgAppointment
{
    public string Id { get; set; } = string.Empty;
    public string SrNo { get; set; } = string.Empty;
    public string ClientName { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Contact { get; set; } = string.Empty;
    public string Reference { get; set; } = "Walk-in Client";
    public string ReferenceName { get; set; } = string.Empty;
    public string InternalReference { get; set; } = string.Empty;
    public string Requirements { get; set; } = string.Empty;
    public DateTime AppointmentDate { get; set; }
    public string AppointmentTime { get; set; } = string.Empty;
    public string Remark { get; set; } = string.Empty;
    public string Status { get; set; } = "Scheduled";
    public string? CreatedByUserId { get; set; }

    public string CreatedByJson { get; set; } = "{}";
    public string? UpdatedByJson { get; set; }
    public string LogActivityJson { get; set; } = "[]";
    public string FollowUpsJson { get; set; } = "[]";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgAppointmentActivity
{
    public string Id { get; set; } = string.Empty;
    public string AppointmentId { get; set; } = string.Empty;
    public string ActivityType { get; set; } = "Other";
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime ActivityDate { get; set; } = DateTime.UtcNow;
    public string CreatedByJson { get; set; } = "{}";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgAppointmentAuditLog
{
    public string Id { get; set; } = string.Empty;
    public string RecordId { get; set; } = string.Empty;
    public string CollectionName { get; set; } = "lumos_appointments";
    public string Action { get; set; } = "UPDATE";
    public string ChangedByJson { get; set; } = "{}";
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
    public string ChangesJson { get; set; } = "[]";
    public string Remarks { get; set; } = "Updated via Appointment Profile";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}
