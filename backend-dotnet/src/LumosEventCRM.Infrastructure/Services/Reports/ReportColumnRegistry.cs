namespace LumosEventCRM.Infrastructure.Services.Reports;

public static class ReportColumnRegistry
{
    private static readonly IReadOnlyList<ReportColumnDef> AccountColumns = new List<ReportColumnDef>
    {
        new("accountNumber", "Account Number", "text", false, "accounts"),
        new("accountName", "Account Name", "text", false, "accounts"),
        new("customerName", "Customer Name", "text", false, "accounts"),
        new("verticalName", "Vertical Name", "text", false, "accounts"),
        new("accountOwner", "Account Owner", "text", false, "accounts"),
        new("accountOwnerEmail", "Owner Email", "text", false, "accounts"),
        new("accountCategory", "Account Category", "text", false, "accounts"),
        new("accountSource", "Account Source", "text", false, "accounts"),
        new("industryType", "Industry Type", "text", false, "accounts"),
        new("customerType", "Customer Type", "text", false, "accounts"),
        new("customerPriority", "Customer Priority", "text", false, "accounts"),
        new("contactPerson", "Contact Person", "text", false, "accounts"),
        new("designation", "Designation", "text", false, "accounts"),
        new("contactMobile", "Phone", "text", false, "accounts"),
        new("secondaryPhone", "Secondary Phone", "text", false, "accounts"),
        new("contactEmail", "Email", "text", false, "accounts"),
        new("state", "State", "text", false, "accounts"),
        new("city", "City", "text", false, "accounts"),
        new("pincode", "Pincode", "text", false, "accounts"),
        new("address", "Address", "text", false, "accounts"),
        new("consultantName", "Consultant Name", "text", false, "accounts"),
        new("pmcName", "PMC Name", "text", false, "accounts"),
        new("projectName", "Project Name", "text", false, "accounts"),
        new("projectType", "Project Type", "text", false, "accounts"),
        new("productCategory", "Product Category", "text", false, "accounts"),
        new("inquiryRefNo", "Inquiry Ref No", "text", false, "accounts"),
        new("inquiryRefDate", "Inquiry Ref Date", "date", true, "accounts"),
        new("customerRefNo", "Customer Ref No", "text", false, "accounts"),
        new("customerRefDate", "Customer Ref Date", "date", true, "accounts"),
        new("gstin", "GSTIN", "text", false, "accounts"),
        new("jobNo", "Job No", "text", false, "accounts"),
        new("quotationStatus", "Quotation Status", "text", false, "accounts"),
        new("orderStatus", "Order Status", "text", false, "accounts"),
        new("status", "Status", "text", false, "accounts"),
        new("dealValue", "Deal Value", "currency", false, "accounts"),
        new("poValue", "PO Value", "currency", false, "accounts"),
        new("probability", "Probability", "percent", false, "accounts"),
        new("accountDate", "Account Date", "date", true, "accounts"),
        new("expectedClosureDate", "Expected Closure Date", "date", true, "accounts"),
        new("createdAt", "Created Date", "date", true, "accounts"),
        new("updatedAt", "Updated Date", "date", true, "accounts")
    };

    private static readonly IReadOnlyList<ReportColumnDef> DealColumns = new List<ReportColumnDef>
    {
        new("dealNumber", "Deal Number", "text", false, "deals"),
        new("dealName", "Deal Name", "text", false, "deals"),
        new("linkedAccountName", "Account Name", "text", false, "deals"),
        new("customerName", "Customer Name", "text", false, "deals"),
        new("dealOwner", "Deal Owner", "text", false, "deals"),
        new("projectName", "Project Name", "text", false, "deals"),
        new("dealType", "Deal Type", "text", false, "deals"),
        new("productCategory", "Product Category", "text", false, "deals"),
        new("consultantName", "Consultant Name", "text", false, "deals"),
        new("pmcName", "PMC Name", "text", false, "deals"),
        new("state", "State", "text", false, "deals"),
        new("city", "City", "text", false, "deals"),
        new("contactPerson", "Contact Person", "text", false, "deals"),
        new("contactMobile", "Phone", "text", false, "deals"),
        new("contactEmail", "Email", "text", false, "deals"),
        new("gstin", "GSTIN", "text", false, "deals"),
        new("jobNo", "Job No", "text", false, "deals"),
        new("quotationStatus", "Quotation Status", "text", false, "deals"),
        new("orderStatus", "Order Status", "text", false, "deals"),
        new("poNumber", "PO Number", "text", false, "deals"),
        new("status", "Status", "text", false, "deals"),
        new("dealValue", "Deal Value", "currency", false, "deals"),
        new("poValue", "PO Value", "currency", false, "deals"),
        new("probability", "Probability", "percent", false, "deals"),
        new("dealDate", "Deal Date", "date", true, "deals"),
        new("expectedClosureDate", "Expected Closure Date", "date", true, "deals"),
        new("poDate", "PO Date", "date", true, "deals"),
        new("createdAt", "Created Date", "date", true, "deals"),
        new("updatedAt", "Updated Date", "date", true, "deals")
    };

    private static readonly IReadOnlyList<ReportColumnDef> QuotationColumns = new List<ReportColumnDef>
    {
        new("quotationNumber", "Quotation Number", "text", false, "quotations"),
        new("customerName", "Customer Name", "text", false, "quotations"),
        new("projectName", "Project Name", "text", false, "quotations"),
        new("accountOwner", "Quotation Owner", "text", false, "quotations"),
        new("revisionCode", "Revision", "text", false, "quotations"),
        new("quotationStatus", "Quotation Status", "text", false, "quotations"),
        new("status", "Status", "text", false, "quotations"),
        new("subTotal", "Sub Total", "currency", false, "quotations"),
        new("taxAmount", "Tax Amount", "currency", false, "quotations"),
        new("totalAmount", "Total Amount", "currency", false, "quotations"),
        new("validUntil", "Valid Until", "date", true, "quotations"),
        new("createdAt", "Created Date", "date", true, "quotations"),
        new("updatedAt", "Updated Date", "date", true, "quotations")
    };

    public static IReadOnlyList<ReportColumnDef> GetColumns(string moduleType) =>
        (moduleType ?? string.Empty).Trim().ToLowerInvariant() switch
        {
            "accounts" => AccountColumns,
            "deals" => DealColumns,
            "quotations" => QuotationColumns,
            "all" => AccountColumns
                .Select(c => c with { Key = $"accounts.{c.Key}" })
                .Concat(DealColumns.Select(c => c with { Key = $"deals.{c.Key}" }))
                .Concat(QuotationColumns.Select(c => c with { Key = $"quotations.{c.Key}" }))
                .ToList(),
            _ => Array.Empty<ReportColumnDef>()
        };

    public static IReadOnlyList<ReportColumnDef> ResolveSelectedColumns(
        string moduleType,
        string? selectionMode,
        IReadOnlyList<string>? requestedKeys)
    {
        var all = GetColumns(moduleType);
        if (all.Count == 0) return Array.Empty<ReportColumnDef>();

        if (!string.Equals(selectionMode, "custom", StringComparison.OrdinalIgnoreCase) ||
            requestedKeys == null ||
            requestedKeys.Count == 0)
        {
            return all;
        }

        var map = all.ToDictionary(c => c.Key, StringComparer.OrdinalIgnoreCase);
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var resolved = new List<ReportColumnDef>();

        foreach (var key in requestedKeys)
        {
            if (map.TryGetValue(key, out var col) && seen.Add(col.Key))
            {
                resolved.Add(col);
            }
        }

        return resolved.Count > 0 ? resolved : all;
    }
}
