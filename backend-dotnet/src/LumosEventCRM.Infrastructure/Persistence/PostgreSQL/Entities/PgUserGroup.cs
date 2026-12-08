namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgUserGroup
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string GroupName { get; set; } = string.Empty;
    public int CompanyId { get; set; } = 2;
    public string CompanyName { get; set; } = "Lumos";
    public string Role { get; set; } = "employee";
    public string Designation { get; set; } = "Sales Team";
    public string State { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Status { get; set; } = "Active";
    public string CreatedByUserId { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<PgUserGroupMember> Members { get; set; } = new List<PgUserGroupMember>();
}

public class PgUserGroupMember
{
    public string Id { get; set; } = Guid.NewGuid().ToString("N");
    public string GroupId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
    public string AddedByUserId { get; set; } = string.Empty;
    public DateTime AddedAt { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Active";

    public PgUserGroup? Group { get; set; }
}
