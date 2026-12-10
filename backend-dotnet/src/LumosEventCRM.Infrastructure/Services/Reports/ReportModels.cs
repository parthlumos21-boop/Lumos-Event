namespace LumosEventCRM.Infrastructure.Services.Reports;

public sealed record ReportColumnDef(
    string Key,
    string Label,
    string DataType, // text | number | currency | date | percent
    bool IsDateField = false,
    string Module = "accounts");

public sealed record ReportOptionDto(string Id, string Label, string? Email = null);

public sealed record SaveReportRequest(
    string ReportName,
    string? Description,
    string ModuleType,
    string DateField,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string ColumnSelectionMode,
    List<string>? SelectedColumns,
    List<string>? OwnerFilters,
    List<string>? GroupFilters,
    string VisibilityType,
    List<string>? SharedUserIds,
    List<string>? SharedGroupIds,
    bool ChartEnabled = false,
    ReportChartConfig? ChartConfig = null);

public sealed record ReportChartConfig(
    string ChartType, // bar | column | stacked-bar | stacked-column | line | donut | funnel | scatter
    string? Title,
    string XField,
    string? YField,
    string? GroupField,
    string Aggregation, // count | sum | avg | min | max
    string? SectionModule = null, // accounts | deals | quotations (when moduleType == all)
    bool ShowValues = false,
    bool ShowLegend = true,
    bool ShowReferenceLine = false,
    double? ReferenceLineValue = null,
    List<string>? Colors = null);

public sealed record ChartPreviewRequest(
    string ModuleType,
    string? DateField,
    DateOnly? StartDate,
    DateOnly? EndDate,
    List<string>? OwnerFilters,
    List<string>? GroupFilters,
    ReportChartConfig ChartConfig);

public sealed record ChartDataPoint(
    string Name,
    double Value,
    Dictionary<string, double>? Series = null,
    double? XNumeric = null);

public sealed record ChartExecutionResult(
    ReportChartConfig Config,
    IReadOnlyList<string> SeriesKeys,
    IReadOnlyList<ChartDataPoint> Data);

public sealed record ReportSummaryDto(
    string Id,
    string ReportName,
    string? Description,
    string ModuleType,
    string DateField,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string ColumnSelectionMode,
    List<string> SelectedColumns,
    List<string> OwnerFilters,
    List<string> GroupFilters,
    string VisibilityType,
    List<string> SharedUserIds,
    List<string> SharedGroupIds,
    string CreatedBy,
    string? CreatedByName,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    bool ChartEnabled = false,
    ReportChartConfig? ChartConfig = null);

public sealed record ReportPreviewRequest(
    string ModuleType,
    string? DateField,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string ColumnSelectionMode,
    List<string>? SelectedColumns,
    List<string>? OwnerFilters,
    List<string>? GroupFilters,
    int Page = 1,
    int PageSize = 25);

public sealed record ReportSectionResult(
    string Title,
    IReadOnlyList<Dictionary<string, object?>> Rows,
    int TotalRecords);

public sealed record ReportExecutionResult(
    IReadOnlyList<ReportColumnDef> Columns,
    IReadOnlyList<Dictionary<string, object?>> Rows,
    int TotalRecords,
    int Page,
    int PageSize,
    IReadOnlyList<ReportSectionResult>? Sections = null);
