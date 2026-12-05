using System.Text.Json;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public record QuotationContextRequest(
    string? AccountId,
    string? AccountNumber,
    string? DealId,
    string? SourceDealId,
    string? QuotationContext
);

public record QuotationContextResponse(
    IReadOnlyList<QuotationRevisionDto> SavedRevisions,
    IReadOnlyDictionary<string, bool> Locks,
    QuotationAutofillDto Autofill,
    string CurrentRevisionCode,
    int CurrentRevisionNumber,
    string? NextRevisionCode,
    bool NextRevisionAllowed,
    string QuotationStatus,
    string? LatestQuotationId,
    string? LatestQuotationNumber,
    IReadOnlyDictionary<string, decimal> RevisionAmounts,
    IReadOnlyDictionary<string, decimal> SavedRevisionAmounts,
    IReadOnlyDictionary<string, bool> RevisionLocks
);

public record RevisionContextDto(
    string QuotationId,
    int CurrentRevisionNumber,
    string? NextRevisionCode,
    bool NextRevisionAllowed,
    string QuotationStatus,
    IReadOnlyDictionary<string, decimal> SavedRevisionAmounts,
    IReadOnlyDictionary<string, bool> RevisionLocks,
    IReadOnlyList<QuotationRevisionDto> Revisions
);

public record QuotationAutofillDto(
    string ProjectName,
    string ArchitectName,
    string PmcName,
    string ProductName,
    string ProductGroup,
    string TtaOrg,
    string Hsn,
    string CompanyName,
    string ContactPerson,
    string Telephone,
    string Email,
    string Address,
    string City,
    string State,
    string Gstin,
    string AccountOwner
);

public record QuotationLineItemDto(
    string? ProductName,
    string? ProductGroup,
    string? Hsn,
    string Description,
    decimal Quantity,
    string? Unit,
    decimal UnitPrice,
    decimal Discount,
    decimal TaxRate
);

public record SaveQuotationRequest(
    string? EntityType,
    string? EntityId,
    string? AccountId,
    string? DealId,
    string? QuotationContext,
    string? ParentQuotationId,
    string? RequestedQuotationNumber,
    DateTime? QuotationDate,
    DateTime? ValidUntil,
    string? CustomerName,
    string? ProjectName,
    string? ContactPerson,
    string? ProductGroup,
    string? ProductName,
    string? HsnCode,
    string? TtaOrg,
    string? Currency,
    string? RevisionCode,
    string? RevisionReason,
    decimal? R0Amount,
    decimal? SubTotal,
    decimal? DiscountAmount,
    decimal? TaxPercent,
    decimal? TotalAmount,
    string? Notes,
    string? Status,
    IReadOnlyList<QuotationLineItemDto>? Items,
    JsonElement? Metadata
);

public record CreateRevisionRequest(
    string? RevisionCode,
    decimal? RevisionAmount,
    string? RevisionReason,
    decimal? TotalAmount,
    decimal? TaxPercent,
    string? Notes,
    DateTime? ValidUntil,
    JsonElement? Metadata
);

public record RevisionApprovalRequest(string? Remarks);

public record UpdateQuotationStatusRequest(string Status);

public record QuotationRevisionDto(
    string Id,
    string QuotationId,
    string ParentQuotationId,
    int RevisionNo,
    string RevisionCode,
    string? RevisionReason,
    string QuotationNumber,
    decimal TotalAmount,
    string Status,
    string? OwnerId,
    string? OwnerName,
    string? CreatedByName,
    string? ApprovedBy,
    DateTime? ApprovedAt,
    DateTime CreatedAt
);

public record QuotationDto(
    string Id,
    string _id,
    string QuotationNumber,
    string? QuoteNumber,
    long QuotationSequence,
    int QuotationSequenceMonth,
    string EntityType,
    string EntityId,
    string? CustomerId,
    string? DealId,
    string QuotationContext,
    string? ParentQuotationId,
    int RevisionNo,
    string RevisionCode,
    string? RevisionReason,
    string QuotationStatus,
    string Status,
    string? CustomerName,
    string? ProjectName,
    string? ProductGroup,
    string? ProductName,
    string? HsnCode,
    string? TtaOrg,
    string? AccountOwner,
    decimal SubTotal,
    decimal DiscountAmount,
    decimal TaxPercent,
    decimal TaxAmount,
    decimal TotalAmount,
    string Currency,
    DateTime? ValidUntil,
    string? Notes,
    decimal? R0Amount,
    decimal? R1Amount,
    decimal? R2Amount,
    decimal? R3Amount,
    IReadOnlyDictionary<string, decimal> QuotationRevisionAmounts,
    IReadOnlyList<QuotationRevisionDto> Revisions,
    JsonElement? Metadata,
    string? CreatedByName,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    IReadOnlyList<QuotationLineItemDto>? LineItems = null,
    string? AccountNumber = null,
    string? ContactPerson = null,
    string? ContactEmail = null,
    string? ClientAddress = null,
    DateTime? QuotationDate = null,
    string? CustomerRefNo = null,
    DateTime? CustomerRefDate = null,
    string? DeliveryTerms = null,
    string? PaymentTerms = null,
    string? WarrantyTerms = null,
    string? RejectionReason = null
);
