namespace LumosEventCRM.Application.DTOs.Crm;

public sealed record InlineDealStatusRequest
{
    public string Status { get; init; } = string.Empty;
}

public sealed record ChangeDealStatusRequest
{
    public string Status { get; init; } = string.Empty;
    public string? ReasonForLost { get; init; }
    public string? StatusNote { get; init; }
    public string? Note { get; init; }
    public double? PoValue { get; init; }
    public string? OrderReceivedStatus { get; init; }
    public string? QuotationGivenStatus { get; init; }
    public string? Gstin { get; init; }
    public string? JobNo { get; init; }
}

public sealed record UpdateDealPoValueRequest
{
    public double PoValue { get; init; }
}
