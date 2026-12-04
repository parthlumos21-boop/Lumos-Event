namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgAccountOwnershipHistory
{
    public long Id { get; set; }
    public string AccountId { get; set; } = string.Empty;
    public string? FromOwnerUserId { get; set; }
    public long? FromOwnerCode { get; set; }
    public string? ToOwnerUserId { get; set; }
    public long? ToOwnerCode { get; set; }
    public string? ReassignedBy { get; set; }
    public string? Reason { get; set; }
    public DateTime ReassignedAt { get; set; } = DateTime.UtcNow;
}

public class PgDealOwnershipHistory
{
    public long Id { get; set; }
    public string DealId { get; set; } = string.Empty;
    public string? FromOwnerUserId { get; set; }
    public long? FromOwnerCode { get; set; }
    public string? ToOwnerUserId { get; set; }
    public long? ToOwnerCode { get; set; }
    public string? Description { get; set; }
    public string? InternalComments { get; set; }
    public string? ReassignedBy { get; set; }
    public DateTime ReassignedAt { get; set; } = DateTime.UtcNow;
}

public class PgDealStatusHistory
{
    public long Id { get; set; }
    public string DealId { get; set; } = string.Empty;
    public string? OldStatus { get; set; }
    public string NewStatus { get; set; } = string.Empty;
    public string? Remarks { get; set; }
    public string? ReasonForLost { get; set; }
    public double? PoValue { get; set; }
    public string? ChangedBy { get; set; }
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
}

public class PgAccountStatusHistory
{
    public long Id { get; set; }
    public string AccountId { get; set; } = string.Empty;
    public string? OldStatus { get; set; }
    public string NewStatus { get; set; } = string.Empty;
    public string? StatusNote { get; set; }
    public string? ReasonForLost { get; set; }
    public double? PoValue { get; set; }
    public string? ChangedBy { get; set; }
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;
}
