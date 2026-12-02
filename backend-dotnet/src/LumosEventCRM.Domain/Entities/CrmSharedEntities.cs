using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace LumosEventCRM.Domain.Entities;

public class CrmActivityEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("entityType")]
    public string EntityType { get; set; } = "account";

    [BsonElement("entityId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string EntityId { get; set; } = string.Empty;

    [BsonElement("tab")]
    public string Tab { get; set; } = "general";

    [BsonElement("title")]
    public string Title { get; set; } = string.Empty;

    [BsonElement("notes")]
    [BsonIgnoreIfNull]
    public string? Notes { get; set; }

    [BsonElement("metadata")]
    [BsonIgnoreIfNull]
    public BsonDocument? Metadata { get; set; }

    [BsonElement("followUpDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? FollowUpDate { get; set; }

    [BsonElement("followUpStatus")]
    public string FollowUpStatus { get; set; } = "Pending";

    [BsonElement("assignedTo")]
    [BsonIgnoreIfNull]
    public string? AssignedTo { get; set; }

    [BsonElement("createdBy")]
    [BsonIgnoreIfNull]
    public BsonValue? CreatedBy { get; set; }

    [BsonElement("createdByName")]
    [BsonIgnoreIfNull]
    public string? CreatedByName { get; set; }

    [BsonElement("createdByEmail")]
    [BsonIgnoreIfNull]
    public string? CreatedByEmail { get; set; }

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [BsonExtraElements]
    public BsonDocument? ExtraElements { get; set; }
}

public class CrmReminderEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("entityType")]
    public string EntityType { get; set; } = "account";

    [BsonElement("entityId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string EntityId { get; set; } = string.Empty;

    [BsonElement("title")]
    public string Title { get; set; } = string.Empty;

    [BsonElement("description")]
    [BsonIgnoreIfNull]
    public string? Description { get; set; }

    [BsonElement("remindAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime RemindAt { get; set; }

    [BsonElement("assignedToUserId")]
    [BsonIgnoreIfNull]
    public BsonValue? AssignedToUserId { get; set; }

    [BsonElement("assignedToName")]
    [BsonIgnoreIfNull]
    public string? AssignedToName { get; set; }

    [BsonElement("status")]
    public string Status { get; set; } = "Pending";

    [BsonElement("createdBy")]
    [BsonIgnoreIfNull]
    public BsonValue? CreatedBy { get; set; }

    [BsonElement("createdByName")]
    [BsonIgnoreIfNull]
    public string? CreatedByName { get; set; }

    [BsonElement("createdByEmail")]
    [BsonIgnoreIfNull]
    public string? CreatedByEmail { get; set; }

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
public class CrmQuotationItem
{
    [BsonElement("description")]
    public string Description { get; set; } = string.Empty;

    [BsonElement("quantity")]
    public double Quantity { get; set; } = 1;

    [BsonElement("unitPrice")]
    public double UnitPrice { get; set; }

    [BsonElement("amount")]
    public double Amount { get; set; }
}

public class CrmQuotationEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("quotationNumber")]
    public string QuotationNumber { get; set; } = string.Empty;

    [BsonElement("entityType")]
    public string EntityType { get; set; } = "account";

    [BsonElement("entityId")]
    [BsonRepresentation(BsonType.ObjectId)]
    public string EntityId { get; set; } = string.Empty;

    [BsonElement("customerName")]
    [BsonIgnoreIfNull]
    public string? CustomerName { get; set; }

    [BsonElement("projectName")]
    [BsonIgnoreIfNull]
    public string? ProjectName { get; set; }

    [BsonElement("items")]
    public List<CrmQuotationItem> Items { get; set; } = new();

    [BsonElement("subTotal")]
    public double SubTotal { get; set; }

    [BsonElement("taxPercent")]
    public double TaxPercent { get; set; } = 18;

    [BsonElement("taxAmount")]
    public double TaxAmount { get; set; }

    [BsonElement("totalAmount")]
    public double TotalAmount { get; set; }

    [BsonElement("validUntil")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? ValidUntil { get; set; }

    [BsonElement("notes")]
    [BsonIgnoreIfNull]
    public string? Notes { get; set; }

    [BsonElement("status")]
    public string Status { get; set; } = "Sent";

    [BsonElement("createdBy")]
    [BsonIgnoreIfNull]
    public BsonValue? CreatedBy { get; set; }

    [BsonElement("createdByName")]
    [BsonIgnoreIfNull]
    public string? CreatedByName { get; set; }

    [BsonElement("createdByEmail")]
    [BsonIgnoreIfNull]
    public string? CreatedByEmail { get; set; }

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [BsonExtraElements]
    public BsonDocument? ExtraElements { get; set; }
}
