using System.Globalization;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LumosEventCRM.Infrastructure.Services.Reports;

public interface IReportExportService
{
    byte[] GeneratePdf(ReportSummaryDto report, ReportExecutionResult data, string generatedBy);
    byte[] GenerateExcel(ReportSummaryDto report, ReportExecutionResult data, string generatedBy);
}

public class ReportExportService : IReportExportService
{
    private const string LumosTeal = "#31747d";
    private const string CompanyName = "LUMOS BUILDING AUTOMATION PVT LTD";

    private static string? ResolveLogoPath()
    {
        var candidates = new[]
        {
            Path.Combine(AppContext.BaseDirectory, "lumos_logo.png"),
            Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "..", "..", "frontend", "public", "lumos_logo.png")),
            Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "..", "frontend", "public", "lumos_logo.png"))
        };
        return candidates.FirstOrDefault(File.Exists);
    }

    public byte[] GeneratePdf(ReportSummaryDto report, ReportExecutionResult data, string generatedBy)
    {
        QuestPDF.Settings.License = LicenseType.Community;
        var logoPath = ResolveLogoPath();
        var generatedOn = DateTime.UtcNow.AddHours(5.5).ToString("dd-MM-yyyy HH:mm");

        var doc = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(24);
                page.DefaultTextStyle(x => x.FontSize(8.5f).FontColor("#1F2937"));

                page.Header().Column(col =>
                {
                    col.Item().Row(row =>
                    {
                        if (logoPath != null)
                        {
                            row.ConstantItem(90).Height(32).Image(logoPath).FitArea();
                        }
                        row.RelativeItem().Column(c =>
                        {
                            c.Item().AlignCenter().Text(CompanyName).Bold().FontSize(12).FontColor(LumosTeal);
                            c.Item().AlignCenter().Text("CUSTOM REPORT").Bold().FontSize(10).FontColor("#374151");
                        });
                    });

                    col.Item().PaddingTop(6).BorderBottom(1).BorderColor("#E5E7EB").PaddingBottom(6).Row(meta =>
                    {
                        meta.RelativeItem().Column(left =>
                        {
                            left.Item().Text($"Report Name: {report.ReportName}").SemiBold();
                            left.Item().Text($"Source: {CultureInfo.InvariantCulture.TextInfo.ToTitleCase(report.ModuleType)} | Date Field: {report.DateField}");
                        });
                        meta.RelativeItem().Column(right =>
                        {
                            right.Item().AlignRight().Text($"Range: {report.StartDate?.ToString("dd-MM-yyyy") ?? "All"} to {report.EndDate?.ToString("dd-MM-yyyy") ?? "All"}");
                            right.Item().AlignRight().Text($"Total Records: {data.TotalRecords} | Generated On: {generatedOn} | By: {generatedBy}");
                        });
                    });
                });

                page.Content().PaddingTop(8).Column(contentCol =>
                {
                    var sectionsToRender = data.Sections is { Count: > 0 }
                        ? data.Sections
                        : new List<ReportSectionResult> { new("", data.Rows, data.TotalRecords) };

                    foreach (var sec in sectionsToRender)
                    {
                        if (!string.IsNullOrWhiteSpace(sec.Title))
                        {
                            contentCol.Item().PaddingTop(8).PaddingBottom(4)
                                .Text($"{sec.Title} ({sec.TotalRecords})")
                                .Bold().FontSize(10).FontColor(LumosTeal);
                        }

                        contentCol.Item().Table(table =>
                        {
                            table.ColumnsDefinition(cols =>
                            {
                                foreach (var _ in data.Columns)
                                    cols.RelativeColumn();
                            });

                            table.Header(header =>
                            {
                                foreach (var col in data.Columns)
                                {
                                    header.Cell()
                                        .Background(LumosTeal)
                                        .PaddingVertical(5)
                                        .PaddingHorizontal(4)
                                        .Text(col.Label)
                                        .Bold()
                                        .FontSize(8)
                                        .FontColor("#FFFFFF");
                                }
                            });

                            var rowIndex = 0;
                            foreach (var row in sec.Rows)
                            {
                                var bg = rowIndex % 2 == 1 ? "#F9FAFB" : "#FFFFFF";
                                rowIndex++;
                                foreach (var col in data.Columns)
                                {
                                    row.TryGetValue(col.Key, out var val);
                                    table.Cell()
                                        .Background(bg)
                                        .BorderBottom(0.5f)
                                        .BorderColor("#E5E7EB")
                                        .PaddingVertical(4)
                                        .PaddingHorizontal(4)
                                        .Text(FormatValue(val, col.DataType))
                                        .FontSize(8);
                                }
                            }
                        });
                    }
                });

                page.Footer().PaddingTop(6).Row(f =>
                {
                    f.RelativeItem().Text(CompanyName).FontSize(8).FontColor(LumosTeal).SemiBold();
                    f.RelativeItem().AlignRight().Text(x =>
                    {
                        x.Span("Page ").FontSize(8);
                        x.CurrentPageNumber().FontSize(8);
                        x.Span(" of ").FontSize(8);
                        x.TotalPages().FontSize(8);
                    });
                });
            });
        });

        return doc.GeneratePdf();
    }

    public byte[] GenerateExcel(ReportSummaryDto report, ReportExecutionResult data, string generatedBy)
    {
        using var wb = new ClosedXML.Excel.XLWorkbook();
        var ws = wb.Worksheets.Add("Custom Report");
        var colCount = Math.Max(1, data.Columns.Count);
        var teal = ClosedXML.Excel.XLColor.FromHtml(LumosTeal);
        var generatedOn = DateTime.UtcNow.AddHours(5.5).ToString("dd-MM-yyyy HH:mm");

        // Branded Header
        ws.Range(1, 1, 1, colCount).Merge().Value = CompanyName;
        ws.Range(1, 1, 1, colCount).Style.Fill.BackgroundColor = teal;
        ws.Range(1, 1, 1, colCount).Style.Font.FontColor = ClosedXML.Excel.XLColor.White;
        ws.Range(1, 1, 1, colCount).Style.Font.Bold = true;
        ws.Range(1, 1, 1, colCount).Style.Font.FontSize = 13;
        ws.Range(1, 1, 1, colCount).Style.Alignment.Horizontal = ClosedXML.Excel.XLAlignmentHorizontalValues.Center;

        ws.Range(2, 1, 2, colCount).Merge().Value = $"CUSTOM REPORT - {report.ReportName}";
        ws.Range(2, 1, 2, colCount).Style.Font.Bold = true;
        ws.Range(2, 1, 2, colCount).Style.Font.FontColor = teal;
        ws.Range(2, 1, 2, colCount).Style.Alignment.Horizontal = ClosedXML.Excel.XLAlignmentHorizontalValues.Center;

        ws.Range(3, 1, 3, colCount).Merge().Value =
            $"Source: {report.ModuleType} | Date Field: {report.DateField} | Range: {report.StartDate?.ToString("dd-MM-yyyy") ?? "All"} to {report.EndDate?.ToString("dd-MM-yyyy") ?? "All"} | Total: {data.TotalRecords} | Generated: {generatedOn} by {generatedBy}";
        ws.Range(3, 1, 3, colCount).Style.Font.FontSize = 9;

        var sectionsToRender = data.Sections is { Count: > 0 }
            ? data.Sections
            : new List<ReportSectionResult> { new("", data.Rows, data.TotalRecords) };

        var maxLens = data.Columns.Select(c => c.Label.Length).ToArray();
        var rIdx = 5;

        foreach (var sec in sectionsToRender)
        {
            if (!string.IsNullOrWhiteSpace(sec.Title))
            {
                ws.Range(rIdx, 1, rIdx, colCount).Merge().Value = $"{sec.Title} ({sec.TotalRecords})";
                ws.Range(rIdx, 1, rIdx, colCount).Style.Fill.BackgroundColor = ClosedXML.Excel.XLColor.FromHtml("#E9F0F0");
                ws.Range(rIdx, 1, rIdx, colCount).Style.Font.FontColor = teal;
                ws.Range(rIdx, 1, rIdx, colCount).Style.Font.Bold = true;
                rIdx++;
            }

            var secHeaderRow = rIdx;
            for (var i = 0; i < data.Columns.Count; i++)
            {
                var cell = ws.Cell(secHeaderRow, i + 1);
                cell.Value = data.Columns[i].Label;
                cell.Style.Fill.BackgroundColor = teal;
                cell.Style.Font.FontColor = ClosedXML.Excel.XLColor.White;
                cell.Style.Font.Bold = true;
            }
            rIdx++;

            foreach (var row in sec.Rows)
            {
                for (var cIdx = 0; cIdx < data.Columns.Count; cIdx++)
                {
                    var col = data.Columns[cIdx];
                    row.TryGetValue(col.Key, out var val);
                    var cell = ws.Cell(rIdx, cIdx + 1);

                    if (val is DateTime dt)
                    {
                        cell.Value = dt.AddHours(5.5);
                        cell.Style.DateFormat.Format = "dd-MM-yyyy";
                        maxLens[cIdx] = Math.Max(maxLens[cIdx], 12);
                    }
                    else if (val is double or decimal or int or long)
                    {
                        cell.Value = Convert.ToDouble(val, CultureInfo.InvariantCulture);
                        if (col.DataType == "currency")
                        {
                            cell.Style.NumberFormat.Format = "₹#,##0.00";
                            maxLens[cIdx] = Math.Max(maxLens[cIdx], FormatValue(val, col.DataType).Length);
                        }
                        else
                        {
                            maxLens[cIdx] = Math.Max(maxLens[cIdx], val.ToString()?.Length ?? 0);
                        }
                    }
                    else
                    {
                        var str = val?.ToString() ?? string.Empty;
                        cell.Value = str;
                        maxLens[cIdx] = Math.Max(maxLens[cIdx], Math.Min(50, str.Length));
                    }

                    if ((rIdx - secHeaderRow) % 2 == 0)
                        cell.Style.Fill.BackgroundColor = ClosedXML.Excel.XLColor.FromHtml("#F9FAFB");
                    cell.Style.Border.OutsideBorder = ClosedXML.Excel.XLBorderStyleValues.Thin;
                    cell.Style.Border.OutsideBorderColor = ClosedXML.Excel.XLColor.FromHtml("#E5E7EB");
                }
                rIdx++;
            }
            rIdx++;
        }

        // Branded Footer
        var footerRow = rIdx;
        ws.Range(footerRow, 1, footerRow, colCount).Merge().Value = CompanyName;
        ws.Range(footerRow, 1, footerRow, colCount).Style.Fill.BackgroundColor = teal;
        ws.Range(footerRow, 1, footerRow, colCount).Style.Font.FontColor = ClosedXML.Excel.XLColor.White;
        ws.Range(footerRow, 1, footerRow, colCount).Style.Font.Bold = true;
        ws.Range(footerRow, 1, footerRow, colCount).Style.Alignment.Horizontal = ClosedXML.Excel.XLAlignmentHorizontalValues.Center;

        for (var i = 0; i < data.Columns.Count; i++)
        {
            ws.Column(i + 1).Width = Math.Clamp(maxLens[i] + 5, 14, 60);
        }
        ws.PageSetup.PageOrientation = ClosedXML.Excel.XLPageOrientation.Landscape;
        ws.PageSetup.FitToPages(1, 0);

        using var ms = new MemoryStream();
        wb.SaveAs(ms);
        return ms.ToArray();
    }

    private static string FormatValue(object? val, string dataType)
    {
        if (val == null) return "-";
        if (val is DateTime dt) return dt.AddHours(5.5).ToString("dd-MM-yyyy");
        if (dataType == "currency" && val is double or decimal or int or long)
            return $"₹{Convert.ToDouble(val, CultureInfo.InvariantCulture):N2}";
        if (dataType == "percent" && val is double or decimal or int or long)
            return $"{Convert.ToDouble(val, CultureInfo.InvariantCulture):N0}%";
        return val.ToString() ?? "-";
    }
}
