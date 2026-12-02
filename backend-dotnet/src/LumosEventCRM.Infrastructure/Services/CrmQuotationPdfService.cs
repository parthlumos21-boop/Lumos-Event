using LumosEventCRM.Domain.Entities;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LumosEventCRM.Infrastructure.Services;

public interface ICrmQuotationPdfService
{
    byte[] GenerateQuotationPdf(CrmQuotationEntity quotation);
}

public class CrmQuotationPdfService : ICrmQuotationPdfService
{
    static CrmQuotationPdfService()
    {
        QuestPDF.Settings.License = LicenseType.Community;
    }

    public byte[] GenerateQuotationPdf(CrmQuotationEntity q)
    {
        var doc = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(32);
                page.DefaultTextStyle(x => x.FontSize(10));

                page.Header().Column(col =>
                {
                    col.Item().Row(row =>
                    {
                        row.RelativeItem().Column(left =>
                        {
                            left.Item().Text("QUOTATION").FontSize(20).Bold().FontColor("#0F172A");
                            left.Item().Text($"Quotation No: {q.QuotationNumber}").FontSize(10).FontColor("#475569");
                        });
                        row.ConstantItem(180).AlignRight().Column(right =>
                        {
                            right.Item().Text($"Date: {q.CreatedAt.ToLocalTime():dd MMM yyyy}").FontSize(9);
                            if (q.ValidUntil.HasValue)
                                right.Item().Text($"Valid Until: {q.ValidUntil.Value.ToLocalTime():dd MMM yyyy}").FontSize(9);
                            right.Item().Text($"Status: {q.Status}").FontSize(9).Bold();
                        });
                    });

                    col.Item().PaddingTop(10).LineHorizontal(1).LineColor("#CBD5E1");
                });

                page.Content().PaddingVertical(14).Column(col =>
                {
                    col.Item().PaddingBottom(12).Row(row =>
                    {
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Customer:").Bold().FontColor("#334155");
                            c.Item().Text(q.CustomerName ?? "N/A").FontSize(11);
                        });
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().Text("Project:").Bold().FontColor("#334155");
                            c.Item().Text(q.ProjectName ?? "N/A").FontSize(11);
                        });
                    });

                    col.Item().Table(table =>
                    {
                        table.ColumnsDefinition(cols =>
                        {
                            cols.ConstantColumn(30);
                            cols.RelativeColumn(4);
                            cols.RelativeColumn(1);
                            cols.RelativeColumn(1.4f);
                            cols.RelativeColumn(1.6f);
                        });

                        table.Header(h =>
                        {
                            static IContainer HStyle(IContainer c) =>
                                c.Background("#1E293B").Padding(6);

                            h.Cell().Element(HStyle).Text("#").FontColor("#FFFFFF").Bold();
                            h.Cell().Element(HStyle).Text("Description").FontColor("#FFFFFF").Bold();
                            h.Cell().Element(HStyle).AlignRight().Text("Qty").FontColor("#FFFFFF").Bold();
                            h.Cell().Element(HStyle).AlignRight().Text("Unit Price").FontColor("#FFFFFF").Bold();
                            h.Cell().Element(HStyle).AlignRight().Text("Amount").FontColor("#FFFFFF").Bold();
                        });

                        var items = q.Items ?? new List<CrmQuotationItem>();
                        for (int i = 0; i < items.Count; i++)
                        {
                            var it = items[i];
                            var bg = i % 2 == 0 ? "#FFFFFF" : "#F8FAFC";
                            IContainer CStyle(IContainer c) => c.Background(bg).BorderBottom(0.5f).BorderColor("#E2E8F0").Padding(6);

                            table.Cell().Element(CStyle).Text((i + 1).ToString());
                            table.Cell().Element(CStyle).Text(it.Description);
                            table.Cell().Element(CStyle).AlignRight().Text(it.Quantity.ToString("0.##"));
                            table.Cell().Element(CStyle).AlignRight().Text(it.UnitPrice.ToString("N2"));
                            table.Cell().Element(CStyle).AlignRight().Text(it.Amount.ToString("N2"));
                        }
                    });

                    col.Item().PaddingTop(14).AlignRight().Width(220).Column(totals =>
                    {
                        totals.Item().Row(r =>
                        {
                            r.RelativeItem().Text("Sub Total:");
                            r.ConstantItem(90).AlignRight().Text(q.SubTotal.ToString("N2"));
                        });
                        totals.Item().Row(r =>
                        {
                            r.RelativeItem().Text($"Tax ({q.TaxPercent:0.##}%):");
                            r.ConstantItem(90).AlignRight().Text(q.TaxAmount.ToString("N2"));
                        });
                        totals.Item().PaddingTop(4).BorderTop(1).BorderColor("#0F172A").Row(r =>
                        {
                            r.RelativeItem().Text("Total Amount:").Bold();
                            r.ConstantItem(90).AlignRight().Text(q.TotalAmount.ToString("N2")).Bold();
                        });
                    });

                    if (!string.IsNullOrWhiteSpace(q.Notes))
                    {
                        col.Item().PaddingTop(16).Column(n =>
                        {
                            n.Item().Text("Notes:").Bold().FontColor("#334155");
                            n.Item().Text(q.Notes).FontSize(9).FontColor("#475569");
                        });
                    }
                });

                page.Footer().AlignCenter().Text(x =>
                {
                    x.Span("Generated by Lumos Event & Sales CRM | Page ");
                    x.CurrentPageNumber();
                    x.Span(" of ");
                    x.TotalPages();
                });
            });
        });

        return doc.GeneratePdf();
    }
}
