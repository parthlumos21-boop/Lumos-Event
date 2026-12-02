namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgUser
{
    public string Id { get; set; } = string.Empty;
    public long OwnerCode { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Role { get; set; } = "employee";
    public string Department { get; set; } = "General";
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? PlainPassword { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgSession
{
    public string Id { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string RefreshToken { get; set; } = string.Empty;
    public string? UserAgent { get; set; }
    public bool IsValid { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgQRCode
{
    public string Id { get; set; } = string.Empty;
    public string CodeId { get; set; } = "lumos_public_event_form";
    public string Title { get; set; } = "Lumos Event Public Registration Form";
    public string TargetUrl { get; set; } = string.Empty;
    public string QrDataUrl { get; set; } = string.Empty;
    public string Format { get; set; } = "PNG";
    public string Status { get; set; } = "active";
    public string MetadataJson { get; set; } = "{}";
    public string CreatedByJson { get; set; } = "{}";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}
