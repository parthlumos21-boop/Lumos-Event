namespace LumosEventCRM.Infrastructure.Services.Quotations;

public record CalculatedLineItem(
    string? ProductName,
    string? ProductGroup,
    string? Hsn,
    string Description,
    decimal Quantity,
    string Unit,
    decimal UnitPrice,
    decimal Discount,
    decimal TaxRate,
    decimal TaxAmount,
    decimal TotalAmount,
    int LineOrder
);

public record QuotationCalculationResult(
    decimal SubTotal,
    decimal DiscountAmount,
    decimal TaxPercent,
    decimal TaxAmount,
    decimal TotalAmount,
    IReadOnlyList<CalculatedLineItem> LineItems
);

public interface IQuotationCalculationService
{
    QuotationCalculationResult Calculate(
        IReadOnlyList<QuotationLineItemDto>? items,
        decimal? explicitSubTotal,
        decimal? explicitDiscount,
        decimal? explicitTaxPercent,
        decimal? explicitTotalAmount);
}

public class QuotationCalculationService : IQuotationCalculationService
{
    public QuotationCalculationResult Calculate(
        IReadOnlyList<QuotationLineItemDto>? items,
        decimal? explicitSubTotal,
        decimal? explicitDiscount,
        decimal? explicitTaxPercent,
        decimal? explicitTotalAmount)
    {
        var calculatedItems = new List<CalculatedLineItem>();
        decimal subTotal = 0m;
        decimal lineTaxSum = 0m;

        if (items is { Count: > 0 })
        {
            for (var i = 0; i < items.Count; i++)
            {
                var item = items[i];
                var qty = Math.Max(0m, item.Quantity);
                var price = Math.Max(0m, item.UnitPrice);
                var disc = Math.Max(0m, item.Discount);
                var taxRate = Math.Clamp(item.TaxRate, 0m, 100m);

                var baseAmt = Math.Max(0m, Math.Round(qty * price - disc, 2, MidpointRounding.AwayFromZero));
                var taxAmt = Math.Round(baseAmt * taxRate / 100m, 2, MidpointRounding.AwayFromZero);
                var lineTotal = baseAmt + taxAmt;

                subTotal += baseAmt;
                lineTaxSum += taxAmt;

                calculatedItems.Add(new CalculatedLineItem(
                    item.ProductName,
                    item.ProductGroup,
                    item.Hsn,
                    item.Description.Trim(),
                    qty,
                    string.IsNullOrWhiteSpace(item.Unit) ? "Nos" : item.Unit.Trim(),
                    price,
                    disc,
                    taxRate,
                    taxAmt,
                    lineTotal,
                    i
                ));
            }
        }
        else if (explicitSubTotal is > 0)
        {
            subTotal = Math.Round(explicitSubTotal.Value, 2, MidpointRounding.AwayFromZero);
        }
        else if (explicitTotalAmount is > 0)
        {
            subTotal = Math.Round(explicitTotalAmount.Value, 2, MidpointRounding.AwayFromZero);
        }

        var discount = Math.Max(0m, Math.Round(explicitDiscount ?? 0m, 2, MidpointRounding.AwayFromZero));
        var taxable = Math.Max(0m, subTotal - discount);
        var taxPercent = Math.Clamp(explicitTaxPercent ?? 0m, 0m, 100m);
        var taxAmount = lineTaxSum > 0
            ? lineTaxSum
            : Math.Round(taxable * taxPercent / 100m, 2, MidpointRounding.AwayFromZero);

        var totalAmount = explicitTotalAmount is > 0 && (items is null || items.Count == 0) && taxAmount == 0
            ? Math.Round(explicitTotalAmount.Value, 2, MidpointRounding.AwayFromZero)
            : taxable + taxAmount;

        return new QuotationCalculationResult(
            subTotal,
            discount,
            taxPercent,
            taxAmount,
            totalAmount,
            calculatedItems
        );
    }
}
