using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace LumosEventCRM.Domain.Entities;

public class GuestActivityEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("guestId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string GuestId { get; set; } = string.Empty;

    [BsonElement("activityType")]
    public string ActivityType { get; set; } = "Other";

    [BsonElement("title")]
    public string Title { get; set; } = string.Empty;

    [BsonElement("description")]
    public string Description { get; set; } = string.Empty;

    [BsonElement("activityDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime ActivityDate { get; set; } = DateTime.UtcNow;

    [BsonElement("createdBy")]
    public UserRefInfo CreatedBy { get; set; } = new();

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [BsonExtraElements]
    public BsonDocument? ExtraElements { get; set; }
}

[BsonIgnoreExtraElements]
public class AuditChangeItem
{
    [BsonElement("field")]
    public string Field { get; set; } = string.Empty;

    [BsonElement("fieldLabel")]
    [BsonIgnoreIfNull]
    public string? FieldLabel { get; set; }

    [BsonElement("oldValue")]
    [BsonIgnoreIfNull]
    public BsonValue? OldValue { get; set; }

    [BsonElement("newValue")]
    [BsonIgnoreIfNull]
    public BsonValue? NewValue { get; set; }
}

public class GuestAuditLogEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("recordId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string RecordId { get; set; } = string.Empty;

    [BsonElement("collectionName")]
    public string CollectionName { get; set; } = "lumos_event";

    [BsonElement("action")]
    public string Action { get; set; } = "UPDATE";

    [BsonElement("changedBy")]
    public UserRefInfo ChangedBy { get; set; } = new();

    [BsonElement("changedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("changes")]
    public List<AuditChangeItem> Changes { get; set; } = new();

    [BsonElement("remarks")]
    public string Remarks { get; set; } = "Updated via Guest Profile";

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [BsonExtraElements]
    public BsonDocument? ExtraElements { get; set; }
}
