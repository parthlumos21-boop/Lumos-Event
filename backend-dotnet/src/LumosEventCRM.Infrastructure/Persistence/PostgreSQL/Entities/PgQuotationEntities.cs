namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;

public class PgQuotationNumberCounter
{
    public string Id { get; set; } = string.Empty;
    public int FinancialYear { get; set; }
    public long Sequence { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class PgQuotationRevision
{
    public string Id { get; set; } = string.Empty;
    public string QuotationId { get; set; } = string.Empty;
    public string ParentQuotationId { get; set; } = string.Empty;
    public string QuotationContext { get; set; } = "account";
    public int RevisionNo { get; set; }
    public string RevisionCode { get; set; } = "R0";
    public string? RevisionReason { get; set; }
    public string QuotationNumber { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = "Open";
    public string? OwnerId { get; set; }
    public string? OwnerName { get; set; }
    public string? CreatedBy { get; set; }
    public string? CreatedByName { get; set; }
    public string? ApprovedBy { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public int Version { get; set; } = 1;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class PgRevisionApproval
{
    public string Id { get; set; } = string.Empty;
    public string RevisionId { get; set; } = string.Empty;
    public string Action { get; set; } = string.Empty;
    public string? Remarks { get; set; }
    public string? ActionBy { get; set; }
    public string? ActionByName { get; set; }
    public DateTime ActionAt { get; set; } = DateTime.UtcNow;
}

public class PgQuotationOwnershipHistory
{
    public string Id { get; set; } = string.Empty;
    public string QuotationId { get; set; } = string.Empty;
    public string? PreviousOwnerId { get; set; }
    public string? PreviousOwnerName { get; set; }
    public string? NewOwnerId { get; set; }
    public string? NewOwnerName { get; set; }
    public string? ReassignedBy { get; set; }
    public DateTime ReassignedAt { get; set; } = DateTime.UtcNow;
    public string? Remarks { get; set; }
}

public class PgQuotationRevisionAmount
{
    public string Id { get; set; } = string.Empty;
    public string QuotationId { get; set; } = string.Empty;
    public string ParentQuotationId { get; set; } = string.Empty;
    public string QuotationContext { get; set; } = "account";
    public string RevisionCode { get; set; } = "R0";
    public decimal Amount { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class PgQuotationLineItem
{
    public string Id { get; set; } = string.Empty;
    public string QuotationId { get; set; } = string.Empty;
    public string? ProductName { get; set; }
    public string? ProductGroup { get; set; }
    public string? Hsn { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal Quantity { get; set; } = 1;
    public string Unit { get; set; } = "Nos";
    public decimal UnitPrice { get; set; }
    public decimal Discount { get; set; }
    public decimal TaxRate { get; set; }
    public decimal TaxAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public int LineOrder { get; set; }
}

public class PgQuotationAttachment
{
    public string Id { get; set; } = string.Empty;
    public string QuotationId { get; set; } = string.Empty;
    public string? RevisionId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = "application/octet-stream";
    public long FileSize { get; set; }
    public string StoragePath { get; set; } = string.Empty;
    public string? UploadedBy { get; set; }
    public string? UploadedByName { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
