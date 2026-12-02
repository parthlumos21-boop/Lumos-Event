using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace LumosEventCRM.Domain.Entities;

/// <summary>
/// Maps to existing MongoDB `deals` collection. Preserves legacy Swati CRM fields via ExtraElements.
/// Stores `status` only (no `stage` field).
/// </summary>
public class DealEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("legacyId")]
    [BsonIgnoreIfNull]
    public BsonValue? LegacyId { get; set; }

    [BsonElement("dealNumber")]
    [BsonIgnoreIfNull]
    public string? DealNumber { get; set; }

    [BsonElement("dealName")]
    public string DealName { get; set; } = string.Empty;

    [BsonElement("title")]
    [BsonIgnoreIfNull]
    public string? Title { get; set; }

    [BsonElement("accountId")]
    [BsonIgnoreIfNull]
    public BsonValue? AccountId { get; set; }

    [BsonElement("accountNumber")]
    [BsonIgnoreIfNull]
    public string? AccountNumber { get; set; }

    [BsonElement("linkedAccountName")]
    [BsonIgnoreIfNull]
    public string? LinkedAccountName { get; set; }

    [BsonElement("linkedAccountNumber")]
    [BsonIgnoreIfNull]
    public string? LinkedAccountNumber { get; set; }

    [BsonElement("customerName")]
    [BsonIgnoreIfNull]
    public string? CustomerName { get; set; }

    [BsonElement("customerNumber")]
    [BsonIgnoreIfNull]
    public string? CustomerNumber { get; set; }

    [BsonElement("sourceType")]
    public string SourceType { get; set; } = "lead";

    [BsonElement("sourceId")]
    [BsonIgnoreIfNull]
    public string? SourceId { get; set; }

    [BsonElement("dealOwner")]
    [BsonIgnoreIfNull]
    public string? DealOwner { get; set; }

    [BsonElement("dealOwnerEmail")]
    [BsonIgnoreIfNull]
    public string? DealOwnerEmail { get; set; }

    [BsonElement("ownerUserId")]
    [BsonIgnoreIfNull]
    public BsonValue? OwnerUserId { get; set; }

    [BsonElement("dealDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? DealDate { get; set; }

    [BsonElement("projectName")]
    [BsonIgnoreIfNull]
    public string? ProjectName { get; set; }

    [BsonElement("dealType")]
    [BsonIgnoreIfNull]
    public string? DealType { get; set; }

    [BsonElement("description")]
    [BsonIgnoreIfNull]
    public string? Description { get; set; }

    [BsonElement("dealValue")]
    public double DealValue { get; set; }

    [BsonElement("poValue")]
    public double PoValue { get; set; }

    [BsonElement("currency")]
    public string Currency { get; set; } = "INR";

    [BsonElement("status")]
    public string Status { get; set; } = "new";

    [BsonElement("probability")]
    public double Probability { get; set; } = 10;

    [BsonElement("expectedClosureDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? ExpectedClosureDate { get; set; }

    [BsonElement("productCategory")]
    [BsonIgnoreIfNull]
    public string? ProductCategory { get; set; }

    [BsonElement("consultantName")]
    [BsonIgnoreIfNull]
    public string? ConsultantName { get; set; }

    [BsonElement("pmcName")]
    [BsonIgnoreIfNull]
    public string? PmcName { get; set; }

    [BsonElement("address")]
    [BsonIgnoreIfNull]
    public string? Address { get; set; }

    [BsonElement("city")]
    [BsonIgnoreIfNull]
    public string? City { get; set; }

    [BsonElement("state")]
    [BsonIgnoreIfNull]
    public string? State { get; set; }

    [BsonElement("customerRefNo")]
    [BsonIgnoreIfNull]
    public string? CustomerRefNo { get; set; }

    [BsonElement("customerRefDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? CustomerRefDate { get; set; }

    [BsonElement("gstin")]
    [BsonIgnoreIfNull]
    public string? Gstin { get; set; }

    [BsonElement("jobNo")]
    [BsonIgnoreIfNull]
    public string? JobNo { get; set; }

    [BsonElement("quotationStatus")]
    [BsonIgnoreIfNull]
    public string? QuotationStatus { get; set; }

    [BsonElement("orderStatus")]
    [BsonIgnoreIfNull]
    public string? OrderStatus { get; set; }

    [BsonElement("poConverted")]
    public bool PoConverted { get; set; }

    [BsonElement("poNumber")]
    [BsonIgnoreIfNull]
    public string? PoNumber { get; set; }

    [BsonElement("poDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? PoDate { get; set; }

    [BsonElement("poConvertedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? PoConvertedAt { get; set; }

    [BsonElement("poConvertedBy")]
    [BsonIgnoreIfNull]
    public string? PoConvertedBy { get; set; }

    [BsonElement("contactPerson")]
    [BsonIgnoreIfNull]
    public string? ContactPerson { get; set; }

    [BsonElement("designation")]
    [BsonIgnoreIfNull]
    public string? Designation { get; set; }

    [BsonElement("contactEmail")]
    [BsonIgnoreIfNull]
    public string? ContactEmail { get; set; }

    [BsonElement("contactMobile")]
    [BsonIgnoreIfNull]
    public string? ContactMobile { get; set; }

    [BsonElement("secondaryPhone")]
    [BsonIgnoreIfNull]
    public string? SecondaryPhone { get; set; }

    [BsonElement("contacts")]
    public List<CrmContactItem> Contacts { get; set; } = new();

    [BsonElement("companyId")]
    [BsonIgnoreIfNull]
    public BsonValue? CompanyId { get; set; }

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
