namespace LumosEventCRM.Application.DTOs.Crm;

public sealed record InlineAccountStatusRequest
{
    public string Status { get; init; } = string.Empty;
}

public sealed record ChangeAccountStatusRequest
{
    public string Status { get; init; } = string.Empty;
    public string? ReasonForLost { get; init; }
    public string? StatusNote { get; init; }
    public double? PoValue { get; init; }
    public string? OrderReceivedStatus { get; init; }
    public string? QuotationGivenStatus { get; init; }
    public string? Gstin { get; init; }
    public string? JobNo { get; init; }
}

public sealed record UpdateAccountPoValueRequest
{
    public double PoValue { get; init; }
}
