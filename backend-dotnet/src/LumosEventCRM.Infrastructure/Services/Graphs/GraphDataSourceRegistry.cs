namespace LumosEventCRM.Infrastructure.Services.Graphs;

public sealed record GraphFieldDef(
    string Key,
    string Label,
    string DataType, // text | number | currency | date | percent
    bool IsDateField = false);

public sealed record GraphDataSourceDef(
    string Key,
    string Label,
    IReadOnlyList<GraphFieldDef> Fields);

public static class GraphDataSourceRegistry
{
    private static readonly IReadOnlyList<GraphFieldDef> LeadFields = new List<GraphFieldDef>
    {
        new("accountName", "Account Name", "text"),
        new("accountOwner", "Account Owner", "text"),
        new("accountCategory", "Account Category", "text"),
        new("accountSource", "Account Source", "text"),
        new("industryType", "Industry Type", "text"),
        new("customerType", "Customer Type", "text"),
        new("customerPriority", "Priority", "text"),
        new("state", "State", "text"),
        new("city", "City", "text"),
        new("status", "Status", "text"),
        new("dealValue", "Deal Value", "currency"),
        new("poValue", "PO Value", "currency"),
        new("probability", "Probability", "percent"),
        new("accountDate", "Account Date", "date", true),
        new("createdAt", "Created Date", "date", true)
    };

    private static readonly IReadOnlyList<GraphFieldDef> DealFields = new List<GraphFieldDef>
    {
        new("dealName", "Deal Name", "text"),
        new("linkedAccountName", "Account Name", "text"),
        new("dealOwner", "Deal Owner", "text"),
        new("dealType", "Deal Type", "text"),
        new("productCategory", "Product Category", "text"),
        new("state", "State", "text"),
        new("city", "City", "text"),
        new("status", "Status", "text"),
        new("quotationStatus", "Quotation Status", "text"),
        new("orderStatus", "Order Status", "text"),
        new("dealValue", "Deal Value", "currency"),
        new("poValue", "PO Value", "currency"),
        new("probability", "Probability", "percent"),
        new("dealDate", "Deal Date", "date", true),
        new("expectedClosureDate", "Expected Closure Date", "date", true),
        new("createdAt", "Created Date", "date", true)
    };

    private static readonly IReadOnlyList<GraphFieldDef> QuotationFields = new List<GraphFieldDef>
    {
        new("quotationNumber", "Quotation Number", "text"),
        new("customerName", "Customer Name", "text"),
        new("accountOwner", "Quotation Owner", "text"),
        new("revisionCode", "Revision", "text"),
        new("quotationStatus", "Quotation Status", "text"),
        new("status", "Status", "text"),
        new("subTotal", "Sub Total", "currency"),
        new("taxAmount", "Tax Amount", "currency"),
        new("totalAmount", "Total Amount", "currency"),
        new("validUntil", "Valid Until", "date", true),
        new("createdAt", "Created Date", "date", true)
    };

    public static IReadOnlyList<GraphDataSourceDef> GetDataSources() => new List<GraphDataSourceDef>
    {
        new("leads", "Leads / Accounts", LeadFields),
        new("deals", "Deals", DealFields),
        new("quotations", "Quotations", QuotationFields)
    };

    public static IReadOnlyList<GraphFieldDef> GetFields(string dataSource) =>
        (dataSource ?? string.Empty).Trim().ToLowerInvariant() switch
        {
            "leads" => LeadFields,
            "deals" => DealFields,
            "quotations" => QuotationFields,
            _ => Array.Empty<GraphFieldDef>()
        };
}
