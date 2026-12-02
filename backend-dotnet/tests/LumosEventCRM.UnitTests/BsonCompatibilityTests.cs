using LumosEventCRM.Domain.Entities;
using MongoDB.Bson;
using MongoDB.Bson.Serialization;

namespace LumosEventCRM.UnitTests;

public class BsonCompatibilityTests
{
    private static T RoundTrip<T>(T entity)
    {
        var doc = entity.ToBsonDocument();
        return BsonSerializer.Deserialize<T>(doc);
    }

    [Fact]
    public void LeadAccount_RoundTrip_PreservesExtraElements_And_StatusOnly()
    {
        var oid = ObjectId.GenerateNewId().ToString();
        var rawDoc = new BsonDocument
        {
            { "_id", ObjectId.Parse(oid) },
            { "accountName", "Test Account" },
            { "status", "new" },
            { "legacyCustomTag", "swati-legacy-2024" },
            { "legacyNumericId", 9942 }
        };

        var deserialized = BsonSerializer.Deserialize<LeadAccountEntity>(rawDoc);
        Assert.Equal(oid, deserialized.Id);
        Assert.Equal("new", deserialized.Status);
        Assert.NotNull(deserialized.ExtraElements);
        Assert.Equal("swati-legacy-2024", deserialized.ExtraElements!["legacyCustomTag"].AsString);
        Assert.Equal(9942, deserialized.ExtraElements["legacyNumericId"].AsInt32);

        var reserialized = deserialized.ToBsonDocument();
        Assert.True(reserialized.Contains("legacyCustomTag"));
        Assert.True(reserialized.Contains("legacyNumericId"));
        Assert.False(reserialized.Contains("stage"));
    }

    [Fact]
    public void Deal_RoundTrip_PreservesExtraElements_And_StatusOnly()
    {
        var oid = ObjectId.GenerateNewId().ToString();
        var rawDoc = new BsonDocument
        {
            { "_id", ObjectId.Parse(oid) },
            { "dealName", "Mega Project" },
            { "status", "proposal" },
            { "dealValue", 150000.5 },
            { "legacySwatiRef", "SW-900" }
        };

        var deserialized = BsonSerializer.Deserialize<DealEntity>(rawDoc);
        Assert.Equal(oid, deserialized.Id);
        Assert.Equal("proposal", deserialized.Status);
        Assert.Equal(150000.5, deserialized.DealValue);
        Assert.Equal("SW-900", deserialized.ExtraElements!["legacySwatiRef"].AsString);

        var reserialized = deserialized.ToBsonDocument();
        Assert.True(reserialized.Contains("legacySwatiRef"));
        Assert.False(reserialized.Contains("stage"));
    }

    [Fact]
    public void Guest_RoundTrip_PreservesFeedbackTypeHyphen_And_ExtraElements()
    {
        var oid = ObjectId.GenerateNewId().ToString();
        var guest = new GuestEntity
        {
            Id = oid,
            Guest = new GuestContactInfo { Name = "Rohan", Phone = "9876543210" },
            Feedback = new GuestFeedbackInfo { Rating = 5, StaffRating = 4, FeedbackType = "staff-rating", FeedbackTypeHyphen = "staff-rating" },
            ExtraElements = new BsonDocument { { "legacySource", "qr-v1" } }
        };

        var doc = guest.ToBsonDocument();
        Assert.Equal("staff-rating", doc["feedback"]["feedback-type"].AsString);
        Assert.Equal("qr-v1", doc["legacySource"].AsString);

        var back = BsonSerializer.Deserialize<GuestEntity>(doc);
        Assert.Equal("Rohan", back.Guest.Name);
        Assert.Equal("qr-v1", back.ExtraElements!["legacySource"].AsString);
    }

    [Fact]
    public void AllRemainingCollections_RoundTrip_WithoutFieldLoss()
    {
        var oid = ObjectId.GenerateNewId().ToString();
        var objectIdVal = ObjectId.Parse(oid);

        var user = RoundTrip(new UserEntity
        {
            Id = oid,
            Name = "Admin",
            Email = "admin@lumos.com",
            Password = "hashed",
            Role = "admin",
            ExtraElements = new BsonDocument("legacyFlag", true)
        });
        Assert.True(user.ExtraElements!["legacyFlag"].AsBoolean);

        var session = RoundTrip(new SessionEntity { Id = oid, UserId = oid, RefreshToken = "tok" });
        Assert.Equal("tok", session.RefreshToken);

        var qr = RoundTrip(new QRCodeEntity { Id = oid, CodeId = "PERM", TargetUrl = "http://localhost:6001/form" });
        Assert.Equal("PERM", qr.CodeId);

        var guestAct = RoundTrip(new GuestActivityEntity { Id = oid, GuestId = oid, Description = "Called" });
        Assert.Equal("Called", guestAct.Description);

        var guestAudit = RoundTrip(new GuestAuditLogEntity { Id = oid, RecordId = oid, Action = "CREATE" });
        Assert.Equal("CREATE", guestAudit.Action);

        var appt = RoundTrip(new AppointmentEntity { Id = oid, SrNo = "APT-0001", ClientName = "Client" });
        Assert.Equal("APT-0001", appt.SrNo);

        var apptAct = RoundTrip(new AppointmentActivityEntity { Id = oid, AppointmentId = oid, Title = "Visit" });
        Assert.Equal("Visit", apptAct.Title);

        var apptAudit = RoundTrip(new AppointmentAuditLogEntity { Id = oid, RecordId = oid, Action = "UPDATE" });
        Assert.Equal("UPDATE", apptAudit.Action);

        var crmAct = RoundTrip(new CrmActivityEntity { Id = oid, EntityId = oid, Title = "Follow-up" });
        Assert.Equal("Follow-up", crmAct.Title);

        var crmRem = RoundTrip(new CrmReminderEntity { Id = oid, EntityId = oid, Title = "Call back", RemindAt = DateTime.UtcNow });
        Assert.Equal("Call back", crmRem.Title);

        var crmQt = RoundTrip(new CrmQuotationEntity { Id = oid, EntityId = oid, QuotationNumber = "QT-001" });
        Assert.Equal("QT-001", crmQt.QuotationNumber);
    }
}
