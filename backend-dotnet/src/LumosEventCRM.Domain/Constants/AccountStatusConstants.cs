namespace LumosEventCRM.Domain.Constants;

public static class AccountStatusConstants
{
    public static readonly IReadOnlyList<string> AllowedStatuses =
    [
        "new",
        "priority_1",
        "priority_2",
        "follow_up",
        "technical_offer",
        "commercial_offer",
        "quotation_sent",
        "quote_revision",
        "not_quoted",
        "convert_to_po",
        "rejected"
    ];

    public static readonly IReadOnlyList<string> ReasonForLostOptions =
    [
        "Intense Competition",
        "On Hold",
        "Payment Terms not matching",
        "Delivery not matching",
        "Budgetory Offer"
    ];

    public static readonly IReadOnlyList<string> CustomerClassificationOptions = ["OLD", "NEW"];

    public static string Normalize(string? status)
        => string.IsNullOrWhiteSpace(status) ? "new" : status.Trim().ToLowerInvariant();

    public static bool IsValid(string? status)
        => !string.IsNullOrWhiteSpace(status) && AllowedStatuses.Contains(Normalize(status));
}
