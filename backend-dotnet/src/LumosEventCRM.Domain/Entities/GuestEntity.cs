using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace LumosEventCRM.Domain.Entities;

[BsonIgnoreExtraElements]
public class UserRefInfo
{
    [BsonElement("userId")]
    [BsonIgnoreIfNull]
    public BsonValue? UserId { get; set; }

    [BsonElement("name")]
    [BsonIgnoreIfNull]
    public string? Name { get; set; }

    [BsonElement("email")]
    [BsonIgnoreIfNull]
    public string? Email { get; set; }

    [BsonElement("role")]
    [BsonIgnoreIfNull]
    public string? Role { get; set; }
}

[BsonIgnoreExtraElements]
public class GuestEventInfo
{
    [BsonElement("type")]
    public string Type { get; set; } = "office_opening";

    [BsonElement("name")]
    public string Name { get; set; } = "Lumos Office Opening";

    [BsonElement("eventDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime EventDate { get; set; } = DateTime.UtcNow;
}

[BsonIgnoreExtraElements]
public class GuestContactInfo
{
    [BsonElement("name")]
    public string Name { get; set; } = string.Empty;

    [BsonElement("phone")]
    public string Phone { get; set; } = string.Empty;

    [BsonElement("email")]
    [BsonIgnoreIfNull]
    public string? Email { get; set; }

    [BsonElement("company")]
    [BsonIgnoreIfNull]
    public string? Company { get; set; }
}

[BsonIgnoreExtraElements]
public class GuestFollowUpInfo
{
    [BsonElement("required")]
    public bool Required { get; set; }

    [BsonElement("preferredMethod")]
    [BsonIgnoreIfNull]
    public string? PreferredMethod { get; set; }
}

[BsonIgnoreExtraElements]
public class GuestFeedbackInfo
{
    [BsonElement("rating")]
    public double Rating { get; set; }

    [BsonElement("staffRating")]
    public double StaffRating { get; set; }

    [BsonElement("feedbackType")]
    public string FeedbackType { get; set; } = "staff-rating";

    [BsonElement("feedback-type")]
    public string FeedbackTypeHyphen { get; set; } = "staff-rating";

    [BsonElement("liked")]
    public List<string> Liked { get; set; } = new();

    [BsonElement("comments")]
    [BsonIgnoreIfNull]
    public string? Comments { get; set; }
}

public class GuestEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("event")]
    public GuestEventInfo Event { get; set; } = new();

    [BsonElement("guest")]
    public GuestContactInfo Guest { get; set; } = new();

    [BsonElement("relationship")]
    public string Relationship { get; set; } = string.Empty;

    [BsonElement("interests")]
    public List<string> Interests { get; set; } = new();

    [BsonElement("followUp")]
    public GuestFollowUpInfo FollowUp { get; set; } = new();

    [BsonElement("feedback")]
    public GuestFeedbackInfo Feedback { get; set; } = new();

    [BsonElement("createdBy")]
    public UserRefInfo CreatedBy { get; set; } = new() { Name = "Admin", Email = "admin@lumossolution.com", Role = "admin" };

    [BsonElement("updatedBy")]
    [BsonIgnoreIfNull]
    public UserRefInfo? UpdatedBy { get; set; }

    [BsonElement("createdAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [BsonElement("updatedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [BsonExtraElements]
    public BsonDocument? ExtraElements { get; set; }
}
