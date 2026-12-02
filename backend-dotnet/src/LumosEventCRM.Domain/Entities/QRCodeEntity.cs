using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace LumosEventCRM.Domain.Entities;

[BsonIgnoreExtraElements]
public class QRCodeMetadata
{
    [BsonElement("eventName")]
    public string EventName { get; set; } = "Lumos Office Opening";

    [BsonElement("errorCorrectionLevel")]
    public string ErrorCorrectionLevel { get; set; } = "H";

    [BsonElement("margin")]
    public int Margin { get; set; } = 2;

    [BsonElement("width")]
    public int Width { get; set; } = 1024;
}

[BsonIgnoreExtraElements]
public class QRCodeCreatedBy
{
    [BsonElement("role")]
    public string Role { get; set; } = "admin";

    [BsonElement("email")]
    public string Email { get; set; } = "admin@lumossolution.com";
}

public class QRCodeEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("codeId")]
    public string CodeId { get; set; } = "lumos_public_event_form";

    [BsonElement("title")]
    public string Title { get; set; } = "Lumos Event Public Registration Form";

    [BsonElement("targetUrl")]
    public string TargetUrl { get; set; } = string.Empty;

    [BsonElement("qrDataUrl")]
    public string QrDataUrl { get; set; } = string.Empty;

    [BsonElement("format")]
    public string Format { get; set; } = "PNG";

    [BsonElement("status")]
    public string Status { get; set; } = "active";

    [BsonElement("metadata")]
    public QRCodeMetadata Metadata { get; set; } = new();

    [BsonElement("createdBy")]
    public QRCodeCreatedBy CreatedBy { get; set; } = new();

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [BsonExtraElements]
    public BsonDocument? ExtraElements { get; set; }
}
