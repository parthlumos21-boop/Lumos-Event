namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgLeadAccount
{
    public string Id { get; set; } = string.Empty;
    public string? LegacyId { get; set; }
    public long? AccountNo { get; set; }
    public string? AccountNumber { get; set; }
    public string AccountName { get; set; } = string.Empty;
    public string? CustomerName { get; set; }
    public string? VerticalName { get; set; }
    public string? AccountOwner { get; set; }
    public string? AccountOwnerEmail { get; set; }
    public string? OwnerUserId { get; set; }
    public long? OwnerCode { get; set; }
    public DateTime? ReassignedAt { get; set; }
    public string? AccountCategory { get; set; }
    public string? AccountSource { get; set; }
    public string? IndustryType { get; set; }
    public string? CustomerType { get; set; }
    public string? State { get; set; }
    public string? City { get; set; }
    public string? Pincode { get; set; }
    public string? Address { get; set; }
    public string? Remark { get; set; }
    public DateTime? AccountDate { get; set; }
    public string? ConsultantName { get; set; }
    public string? InquiryRefNo { get; set; }
    public DateTime? InquiryRefDate { get; set; }
    public string? ProjectName { get; set; }
    public string? ProjectType { get; set; }
    public string? ProductCategory { get; set; }
    public DateTime? DealDate { get; set; }
    public string? DealType { get; set; }
    public string? DealOwner { get; set; }
    public string? Description { get; set; }
    public double PoValue { get; set; }
    public double DealValue { get; set; }
    public string? PmcName { get; set; }
    public DateTime? ExpectedClosureDate { get; set; }
    public double Probability { get; set; }
    public string? CustomerRefNo { get; set; }
    public DateTime? CustomerRefDate { get; set; }
    public string? Gstin { get; set; }
    public string? JobNo { get; set; }
    public string? QuotationStatus { get; set; }
    public string? OrderStatus { get; set; }
    public string? ContactPerson { get; set; }
    public string? Designation { get; set; }
    public string? ContactEmail { get; set; }
    public string? ContactMobile { get; set; }
    public string? SecondaryPhone { get; set; }
    public string ContactsJson { get; set; } = "[]";
    public string Status { get; set; } = "new";
    public string? ReasonForLost { get; set; }
    public DateTime? LostDate { get; set; }
    public DateTime? WonDate { get; set; }
    public DateTime? StatusDate { get; set; }
    public string CustomerPriority { get; set; } = "Normal";
    public string FormType { get; set; } = "account";
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
    public string? CompanyId { get; set; }
    public string? CreatedBy { get; set; }
    public string? CreatedByName { get; set; }
    public string? CreatedByEmail { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgDeal
{
    public string Id { get; set; } = string.Empty;
    public string? LegacyId { get; set; }
    public string? DealNumber { get; set; }
    public string DealName { get; set; } = string.Empty;
    public string? Title { get; set; }
    public string? AccountId { get; set; }
    public string? AccountNumber { get; set; }
    public string? LinkedAccountName { get; set; }
    public string? LinkedAccountNumber { get; set; }
    public string? CustomerName { get; set; }
    public string? CustomerNumber { get; set; }
    public string SourceType { get; set; } = "lead";
    public string? SourceId { get; set; }
    public string? DealOwner { get; set; }
    public string? DealOwnerEmail { get; set; }
    public string? OwnerUserId { get; set; }
    public long? OwnerCode { get; set; }
    public DateTime? ReassignedAt { get; set; }
    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
    public string? DeletedBy { get; set; }
    public DateTime? DealDate { get; set; }
    public string? ProjectName { get; set; }
    public string? DealType { get; set; }
    public string? Description { get; set; }
    public double DealValue { get; set; }
    public double PoValue { get; set; }
    public string Currency { get; set; } = "INR";
    public string Status { get; set; } = "new";
    public string? ReasonForLost { get; set; }
    public DateTime? LostDate { get; set; }
    public DateTime? WonDate { get; set; }
    public DateTime? StatusDate { get; set; }
    public double Probability { get; set; } = 10;
    public DateTime? ExpectedClosureDate { get; set; }
    public string? ProductCategory { get; set; }
    public string? ConsultantName { get; set; }
    public string? PmcName { get; set; }
    public string? Address { get; set; }
    public string? City { get; set; }
    public string? State { get; set; }
    public string? CustomerRefNo { get; set; }
    public DateTime? CustomerRefDate { get; set; }
    public string? Gstin { get; set; }
    public string? JobNo { get; set; }
    public string? QuotationStatus { get; set; }
    public string? OrderStatus { get; set; }
    public bool PoConverted { get; set; }
    public string? PoNumber { get; set; }
    public DateTime? PoDate { get; set; }
    public DateTime? PoConvertedAt { get; set; }
    public string? PoConvertedBy { get; set; }
    public string? ContactPerson { get; set; }
    public string? Designation { get; set; }
    public string? ContactEmail { get; set; }
    public string? ContactMobile { get; set; }
    public string? SecondaryPhone { get; set; }
    public string ContactsJson { get; set; } = "[]";
    public string? CompanyId { get; set; }
    public string? CreatedBy { get; set; }
    public string? CreatedByName { get; set; }
    public string? CreatedByEmail { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgCrmActivity
{
    public string Id { get; set; } = string.Empty;
    public string EntityType { get; set; } = "account";
    public string EntityId { get; set; } = string.Empty;
    public string Tab { get; set; } = "general";
    public string Title { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? MetadataJson { get; set; }
    public DateTime? FollowUpDate { get; set; }
    public string FollowUpStatus { get; set; } = "Pending";
    public string? AssignedTo { get; set; }
    public string? CreatedBy { get; set; }
    public string? CreatedByName { get; set; }
    public string? CreatedByEmail { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgCrmQuotation
{
    public string Id { get; set; } = string.Empty;
    public string QuotationNumber { get; set; } = string.Empty;
    public string? QuoteNumber { get; set; }
    public long QuotationSequence { get; set; }
    public int QuotationSequenceMonth { get; set; }
    public string EntityType { get; set; } = "account";
    public string EntityId { get; set; } = string.Empty;
    public string? CustomerId { get; set; }
    public string? DealId { get; set; }
    public string QuotationContext { get; set; } = "account";
    public string? ParentQuotationId { get; set; }
    public int RevisionNo { get; set; }
    public string RevisionCode { get; set; } = "R0";
    public string? RevisionReason { get; set; }
    public string QuotationStatus { get; set; } = "Draft";
    public string? CustomerName { get; set; }
    public string? ProjectName { get; set; }
    public string? ProductGroup { get; set; }
    public string? ProductName { get; set; }
    public string? HsnCode { get; set; }
    public string? TtaOrg { get; set; }
    public string? AccountOwner { get; set; }
    public string? SelectedAccountOwner { get; set; }
    public string ItemsJson { get; set; } = "[]";
    public double SubTotal { get; set; }
    public double DiscountAmount { get; set; }
    public double TaxPercent { get; set; }
    public double TaxAmount { get; set; }
    public double TotalAmount { get; set; }
    public string Currency { get; set; } = "INR";
    public DateTime? ValidUntil { get; set; }
    public string? Notes { get; set; }
    public string Status { get; set; } = "Sent";
    public int Version { get; set; } = 1;
    public string? MetadataJson { get; set; }
    public string? CreatedBy { get; set; }
    public string? CreatedByName { get; set; }
    public string? CreatedByEmail { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}

public class PgCrmReminder
{
    public string Id { get; set; } = string.Empty;
    public string EntityType { get; set; } = "account";
    public string EntityId { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime RemindAt { get; set; }
    public string? AssignedToUserId { get; set; }
    public string? AssignedToName { get; set; }
    public string? AssignedToEmail { get; set; }
    public string Status { get; set; } = "Pending";
    public string? CreatedBy { get; set; }
    public string? CreatedByName { get; set; }
    public string? CreatedByEmail { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    public string? LegacyDataJson { get; set; }
}
