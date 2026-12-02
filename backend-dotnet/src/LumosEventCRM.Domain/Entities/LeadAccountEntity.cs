using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace LumosEventCRM.Domain.Entities;

[BsonIgnoreExtraElements]
public class CrmContactItem
{
    [BsonElement("name")]
    [BsonIgnoreIfNull]
    public string? Name { get; set; }

    [BsonElement("designation")]
    [BsonIgnoreIfNull]
    public string? Designation { get; set; }

    [BsonElement("email")]
    [BsonIgnoreIfNull]
    public string? Email { get; set; }

    [BsonElement("mobile")]
    [BsonIgnoreIfNull]
    public string? Mobile { get; set; }

    [BsonElement("secondaryPhone")]
    [BsonIgnoreIfNull]
    public string? SecondaryPhone { get; set; }
}

/// <summary>
/// Maps to existing MongoDB `leads` collection. Preserves legacy Swati CRM fields via ExtraElements.
/// Stores `status` only (no `stage` field).
/// </summary>
public class LeadAccountEntity
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("legacyId")]
    [BsonIgnoreIfNull]
    public BsonValue? LegacyId { get; set; }

    [BsonElement("accountNo")]
    [BsonIgnoreIfNull]
    public long? AccountNo { get; set; }

    [BsonElement("accountNumber")]
    [BsonIgnoreIfNull]
    public string? AccountNumber { get; set; }

    [BsonElement("accountName")]
    public string AccountName { get; set; } = string.Empty;

    [BsonElement("customerName")]
    [BsonIgnoreIfNull]
    public string? CustomerName { get; set; }

    [BsonElement("verticalName")]
    [BsonIgnoreIfNull]
    public string? VerticalName { get; set; }

    [BsonElement("accountOwner")]
    [BsonIgnoreIfNull]
    public string? AccountOwner { get; set; }

    [BsonElement("accountOwnerEmail")]
    [BsonIgnoreIfNull]
    public string? AccountOwnerEmail { get; set; }

    [BsonElement("ownerUserId")]
    [BsonIgnoreIfNull]
    public BsonValue? OwnerUserId { get; set; }

    [BsonElement("accountCategory")]
    [BsonIgnoreIfNull]
    public string? AccountCategory { get; set; }

    [BsonElement("accountSource")]
    [BsonIgnoreIfNull]
    public string? AccountSource { get; set; }

    [BsonElement("industryType")]
    [BsonIgnoreIfNull]
    public string? IndustryType { get; set; }

    [BsonElement("customerType")]
    [BsonIgnoreIfNull]
    public string? CustomerType { get; set; }

    [BsonElement("state")]
    [BsonIgnoreIfNull]
    public string? State { get; set; }

    [BsonElement("city")]
    [BsonIgnoreIfNull]
    public string? City { get; set; }

    [BsonElement("pincode")]
    [BsonIgnoreIfNull]
    public string? Pincode { get; set; }

    [BsonElement("address")]
    [BsonIgnoreIfNull]
    public string? Address { get; set; }

    [BsonElement("remark")]
    [BsonIgnoreIfNull]
    public string? Remark { get; set; }

    [BsonElement("accountDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? AccountDate { get; set; }

    [BsonElement("consultantName")]
    [BsonIgnoreIfNull]
    public string? ConsultantName { get; set; }

    [BsonElement("inquiryRefNo")]
    [BsonIgnoreIfNull]
    public string? InquiryRefNo { get; set; }

    [BsonElement("inquiryRefDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? InquiryRefDate { get; set; }

    [BsonElement("projectName")]
    [BsonIgnoreIfNull]
    public string? ProjectName { get; set; }

    [BsonElement("projectType")]
    [BsonIgnoreIfNull]
    public string? ProjectType { get; set; }

    [BsonElement("productCategory")]
    [BsonIgnoreIfNull]
    public string? ProductCategory { get; set; }

    [BsonElement("dealDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? DealDate { get; set; }

    [BsonElement("dealType")]
    [BsonIgnoreIfNull]
    public string? DealType { get; set; }

    [BsonElement("dealOwner")]
    [BsonIgnoreIfNull]
    public string? DealOwner { get; set; }

    [BsonElement("description")]
    [BsonIgnoreIfNull]
    public string? Description { get; set; }

    [BsonElement("poValue")]
    public double PoValue { get; set; }

    [BsonElement("dealValue")]
    public double DealValue { get; set; }

    [BsonElement("pmcName")]
    [BsonIgnoreIfNull]
    public string? PmcName { get; set; }

    [BsonElement("expectedClosureDate")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? ExpectedClosureDate { get; set; }

    [BsonElement("probability")]
    public double Probability { get; set; }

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

    [BsonElement("status")]
    public string Status { get; set; } = "new";

    [BsonElement("customerPriority")]
    public string CustomerPriority { get; set; } = "Normal";

    [BsonElement("formType")]
    public string FormType { get; set; } = "account";

    [BsonElement("isDeleted")]
    public bool IsDeleted { get; set; }

    [BsonElement("deletedAt")]
    [BsonDateTimeOptions(Kind = DateTimeKind.Utc)]
    [BsonIgnoreIfNull]
    public DateTime? DeletedAt { get; set; }

    [BsonElement("deletedBy")]
    [BsonIgnoreIfNull]
    public BsonValue? DeletedBy { get; set; }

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
