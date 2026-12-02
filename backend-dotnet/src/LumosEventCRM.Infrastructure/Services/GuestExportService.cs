using ClosedXML.Excel;
using LumosEventCRM.Domain.Entities;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace LumosEventCRM.Infrastructure.Services;

public record GuestExportColumnDef(string Key, string Header, string Align, double Weight);

public interface IGuestExportService
{
    IReadOnlyList<GuestExportColumnDef> ResolveColumns(IEnumerable<string>? requestedKeys);
    byte[] GenerateExcel(IReadOnlyList<GuestEntity> records, IReadOnlyList<GuestExportColumnDef> columns, string reportName, string dateFormat, bool includeHeaders, bool includeGeneratedDate, string dateRange);
    byte[] GeneratePdf(IReadOnlyList<GuestEntity> records, IReadOnlyList<GuestExportColumnDef> columns, string reportName, string dateFormat, bool includeHeaders, bool includeGeneratedDate, string dateRange);
}

public class GuestExportService : IGuestExportService
{
    static GuestExportService()
    {
        QuestPDF.Settings.License = LicenseType.Community;
    }

    private static readonly Dictionary<string, GuestExportColumnDef> ColumnMap = new(StringComparer.Ordinal)
    {
        ["event.name"] = new("event.name", "Event Name", "left", 1.5),
        ["event.type"] = new("event.type", "Event Type", "left", 1.1),
        ["event.eventDate"] = new("event.eventDate", "Event Date", "center", 1.0),
        ["guest.name"] = new("guest.name", "Guest Name", "left", 1.5),
        ["guest.phone"] = new("guest.phone", "Contact Number", "left", 1.3),
        ["guest.email"] = new("guest.email", "Email", "left", 1.8),
        ["guest.company"] = new("guest.company", "Company", "left", 1.4),
        ["relationship"] = new("relationship", "Relationship", "left", 1.1),
        ["interests"] = new("interests", "Interests", "left", 1.6),
        ["followUp.required"] = new("followUp.required", "Follow-up Required", "center", 1.0),
        ["followUp.preferredMethod"] = new("followUp.preferredMethod", "Preferred Method", "left", 1.2),
        ["feedback.rating"] = new("feedback.rating", "Experience Rating", "center", 0.9),
        ["feedback.staffRating"] = new("feedback.staffRating", "Staff Rating", "center", 0.9),
        ["feedback.feedbackType"] = new("feedback.feedbackType", "Feedback Type", "left", 1.1),
        ["feedback.liked"] = new("feedback.liked", "Liked", "left", 1.5),
        ["feedback.comments"] = new("feedback.comments", "Comments", "left", 2.0),
        ["createdBy.name"] = new("createdBy.name", "Created By Name", "left", 1.2),
        ["createdBy.email"] = new("createdBy.email", "Created By Email", "left", 1.6),
        ["createdBy.role"] = new("createdBy.role", "Created By Role", "center", 0.9),
        ["updatedBy.name"] = new("updatedBy.name", "Updated By Name", "left", 1.2),
        ["updatedBy.email"] = new("updatedBy.email", "Updated By Email", "left", 1.6),
        ["updatedBy.role"] = new("updatedBy.role", "Updated By Role", "center", 0.9),
        ["createdAt"] = new("createdAt", "Created Date", "center", 1.0),
        ["updatedAt"] = new("updatedAt", "Updated Date", "center", 1.0)
    };

    private static readonly string[] DefaultKeys =
    {
        "guest.name", "guest.company", "guest.phone", "guest.email",
        "relationship", "interests", "feedback.rating", "feedback.staffRating",
        "createdBy.name", "createdAt"
    };

    public IReadOnlyList<GuestExportColumnDef> ResolveColumns(IEnumerable<string>? requestedKeys)
    {
        var keys = requestedKeys?.Where(k => !string.IsNullOrWhiteSpace(k)).ToList();
        if (keys is null || keys.Count == 0) keys = DefaultKeys.ToList();

        var seen = new HashSet<string>(StringComparer.Ordinal);
        var resolved = new List<GuestExportColumnDef>();
        foreach (var k in keys)
        {
            var clean = k.Trim();
            if (seen.Add(clean) && ColumnMap.TryGetValue(clean, out var def))
                resolved.Add(def);
        }
        return resolved;
    }

    private static string FormatDate(DateTime? dt, string fmt)
    {
        if (dt is null) return "-";
        var local = dt.Value.ToLocalTime();
        return fmt switch
        {
            "YYYY-MM-DD" => local.ToString("yyyy-MM-dd"),
            "MM/DD/YYYY" => local.ToString("MM/dd/yyyy"),
            _ => local.ToString("dd/MM/yyyy")
        };
    }

    private static string FormatPhone(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return "-";
        var clean = raw.Trim();
        return clean.StartsWith("+91") ? clean : $"+91 {clean}";
    }

    private static string GetValue(GuestEntity r, string key, string dateFormat) => key switch
    {
        "event.name" => r.Event?.Name ?? "-",
        "event.type" => r.Event?.Type ?? "-",
        "event.eventDate" => FormatDate(r.Event?.EventDate, dateFormat),
        "guest.name" => r.Guest?.Name ?? "-",
        "guest.phone" => FormatPhone(r.Guest?.Phone),
        "guest.email" => r.Guest?.Email ?? "-",
        "guest.company" => r.Guest?.Company ?? "-",
        "relationship" => string.IsNullOrWhiteSpace(r.Relationship) ? "-" : r.Relationship,
        "interests" => r.Interests is { Count: > 0 } ? string.Join(", ", r.Interests) : "-",
        "followUp.required" => r.FollowUp?.Required == true ? "Yes" : "No",
        "followUp.preferredMethod" => r.FollowUp?.PreferredMethod ?? "-",
        "feedback.rating" => r.Feedback?.Rating > 0 ? $"{r.Feedback.Rating} ★" : "N/A",
        "feedback.staffRating" => r.Feedback?.StaffRating > 0 ? $"{r.Feedback.StaffRating} ★" : "N/A",
        "feedback.feedbackType" => r.Feedback?.FeedbackType ?? "-",
        "feedback.liked" => r.Feedback?.Liked is { Count: > 0 } ? string.Join(", ", r.Feedback.Liked) : "-",
        "feedback.comments" => r.Feedback?.Comments ?? "-",
        "createdBy.name" => r.CreatedBy?.Name ?? "Admin",
        "createdBy.email" => r.CreatedBy?.Email ?? "-",
        "createdBy.role" => r.CreatedBy?.Role ?? "-",
        "updatedBy.name" => r.UpdatedBy?.Name ?? "-",
        "updatedBy.email" => r.UpdatedBy?.Email ?? "-",
        "updatedBy.role" => r.UpdatedBy?.Role ?? "-",
        "createdAt" => FormatDate(r.CreatedAt, dateFormat),
        "updatedAt" => FormatDate(r.UpdatedAt, dateFormat),
        _ => "-"
    };

    public byte[] GenerateExcel(
        IReadOnlyList<GuestEntity> records,
        IReadOnlyList<GuestExportColumnDef> columns,
        string reportName,
        string dateFormat,
        bool includeHeaders,
        bool includeGeneratedDate,
        string dateRange)
    {
        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("Guest Records");
        var totalCols = columns.Count + 1;

        ws.Cell(1, 1).Value = "Lumos Building Automation Pvt. Ltd.";
        ws.Range(1, 1, 1, totalCols).Merge().Style
            .Font.SetBold(true).Font.SetFontSize(15).Font.SetFontColor(XLColor.FromHtml("#31747d"))
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        ws.Cell(2, 1).Value = (string.IsNullOrWhiteSpace(reportName) ? "GUEST RECORDS REPORT" : reportName).ToUpperInvariant();
        ws.Range(2, 1, 2, totalCols).Merge().Style
            .Font.SetBold(true).Font.SetFontSize(11)
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        ws.Cell(4, 1).Value = $"Total Records: {records.Count}   |   Date Range: {dateRange}" +
            (includeGeneratedDate ? $"   |   Generated: {FormatDate(DateTime.UtcNow, dateFormat)}" : "");
        ws.Range(4, 1, 4, totalCols).Merge();

        var rowIdx = 6;
        if (includeHeaders)
        {
            ws.Cell(rowIdx, 1).Value = "Sr.";
            for (var i = 0; i < columns.Count; i++)
                ws.Cell(rowIdx, i + 2).Value = columns[i].Header;

            var headerRange = ws.Range(rowIdx, 1, rowIdx, totalCols);
            headerRange.Style.Fill.SetBackgroundColor(XLColor.FromHtml("#31747d"));
            headerRange.Style.Font.SetBold(true).Font.SetFontColor(XLColor.White);
            rowIdx++;
        }

        if (records.Count == 0)
        {
            ws.Cell(rowIdx, 1).Value = "No guest records found for the selected criteria.";
            ws.Range(rowIdx, 1, rowIdx, totalCols).Merge().Style
                .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);
        }
        else
        {
            for (var r = 0; r < records.Count; r++)
            {
                ws.Cell(rowIdx, 1).Value = r + 1;
                for (var c = 0; c < columns.Count; c++)
                    ws.Cell(rowIdx, c + 2).Value = GetValue(records[r], columns[c].Key, dateFormat);
                rowIdx++;
            }
        }

        ws.Columns().AdjustToContents(10, 45);
        using var ms = new MemoryStream();
        workbook.SaveAs(ms);
        return ms.ToArray();
    }

    public byte[] GeneratePdf(
        IReadOnlyList<GuestEntity> records,
        IReadOnlyList<GuestExportColumnDef> columns,
        string reportName,
        string dateFormat,
        bool includeHeaders,
        bool includeGeneratedDate,
        string dateRange)
    {
        var title = (string.IsNullOrWhiteSpace(reportName) ? "GUEST RECORDS REPORT" : reportName).ToUpperInvariant();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(28);
                page.DefaultTextStyle(x => x.FontSize(8.5f));

                page.Header().Column(col =>
                {
                    col.Item().AlignCenter().Text("Lumos Building Automation Pvt. Ltd.")
                        .Bold().FontSize(14).FontColor("#31747d");
                    col.Item().AlignCenter().Text(title).Bold().FontSize(10.5f).FontColor("#4A5568");
                    col.Item().PaddingTop(4).Text(
                        $"Total Records: {records.Count}   |   Date Range: {dateRange}" +
                        (includeGeneratedDate ? $"   |   Generated: {FormatDate(DateTime.UtcNow, dateFormat)}" : "")
                    ).FontSize(8.5f).FontColor("#2D3748");
                });

                page.Content().PaddingTop(8).Table(table =>
                {
                    table.ColumnsDefinition(defs =>
                    {
                        defs.ConstantColumn(28);
                        foreach (var c in columns)
                            defs.RelativeColumn((float)c.Weight);
                    });

                    if (includeHeaders)
                    {
                        table.Header(header =>
                        {
                            header.Cell().Background("#31747d").Padding(4).Text("Sr.").Bold().FontColor("#FFFFFF");
                            foreach (var c in columns)
                                header.Cell().Background("#31747d").Padding(4).Text(c.Header).Bold().FontColor("#FFFFFF");
                        });
                    }

                    if (records.Count == 0)
                    {
                        table.Cell().ColumnSpan((uint)(columns.Count + 1)).Border(0.5f).BorderColor("#E2E8F0")
                            .Padding(10).AlignCenter().Text("No guest records found for the selected criteria.")
                            .Italic().FontColor("#718096");
                    }
                    else
                    {
                        for (var i = 0; i < records.Count; i++)
                        {
                            var bg = i % 2 == 1 ? "#F8FAFC" : "#FFFFFF";
                            table.Cell().Background(bg).BorderBottom(0.5f).BorderColor("#E2E8F0").Padding(4).Text($"{i + 1}");
                            foreach (var c in columns)
                                table.Cell().Background(bg).BorderBottom(0.5f).BorderColor("#E2E8F0").Padding(4).Text(GetValue(records[i], c.Key, dateFormat));
                        }
                    }
                });

                page.Footer().Row(row =>
                {
                    row.RelativeItem().AlignCenter().Text("© Lumos Building Automation Pvt. Ltd.").FontSize(8).FontColor("#718096");
                    row.AutoItem().Text(x =>
                    {
                        x.Span("Page ").FontSize(7.5f).FontColor("#A0AEC0");
                        x.CurrentPageNumber().FontSize(7.5f).FontColor("#A0AEC0");
                        x.Span(" of ").FontSize(7.5f).FontColor("#A0AEC0");
                        x.TotalPages().FontSize(7.5f).FontColor("#A0AEC0");
                    });
                });
            });
        });

        return document.GeneratePdf();
    }
}
