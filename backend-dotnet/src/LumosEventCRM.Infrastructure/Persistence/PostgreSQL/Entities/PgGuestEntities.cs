namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgGuest
{
    public string Id { get; set; } = string.Empty;
    public string Relationship { get; set; } = "visitor";
    public string GuestName { get; set; } = string.Empty;
    public string GuestPhone { get; set; } = string.Empty;
    public string? GuestEmail { get; set; }
    public string? GuestCompany { get; set; }
    public DateTime EventDate { get; set; } = DateTime.UtcNow;
    public double Rating { get; set; }
    public double StaffRating { get; set; }
    public bool FollowUpRequired { get; set; }
    public string? CreatedByUserId { get; set; }
    public string? CreatedByEmail { get; set; }
    public string? CreatedByRole { get; set; }

    public string EventJson { get; set; } = "{}";
    public string GuestJson { get; set; } = "{}";
    public string InterestsJson { get; set; } = "[]";
    public string FollowUpJson { get; set; } = "{}";
    public string FeedbackJson { get; set; } = "{}";
    public string CreatedByJson { get; set; } = "{}";
    public string? UpdatedByJson { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgGuestActivity
{
    public string Id { get; set; } = string.Empty;
    public string GuestId { get; set; } = string.Empty;
    public string ActivityType { get; set; } = "Other";
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime ActivityDate { get; set; } = DateTime.UtcNow;
    public string CreatedByJson { get; set; } = "{}";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgGuestAuditLog
{
    public string Id { get; set; } = string.Empty;
    public string RecordId { get; set; } = string.Empty;
    public string CollectionName { get; set; } = "lumos_event";
    public string Action { get; set; } = "UPDATE";
    public string ChangedByJson { get; set; } = "{}";
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
    public string ChangesJson { get; set; } = "[]";
    public string Remarks { get; set; } = "Updated via Guest Profile";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}
