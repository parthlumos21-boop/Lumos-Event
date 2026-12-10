using System.Globalization;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Services.Reports.QueryProviders;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Reports;

public interface ICustomReportChartService
{
    Task<(ChartExecutionResult? Result, string? Error)> GenerateChartAsync(
        string userId,
        bool isAdmin,
        ChartPreviewRequest req,
        CancellationToken ct = default);
}

public class CustomReportChartService : ICustomReportChartService
{
    private static readonly HashSet<string> AllowedChartTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "bar", "column", "stacked-bar", "pie", "line", "donut", "funnel", "scatter"
    };

    private static readonly HashSet<string> AllowedAggregations = new(StringComparer.OrdinalIgnoreCase)
    {
        "count", "sum", "avg", "min", "max"
    };

    private readonly AppDbContext _db;
    private readonly IReadOnlyDictionary<string, IReportQueryProvider> _providers;

    public CustomReportChartService(AppDbContext db, IEnumerable<IReportQueryProvider> providers)
    {
        _db = db;
        _providers = providers.ToDictionary(p => p.ModuleType, StringComparer.OrdinalIgnoreCase);
    }

    public async Task<(ChartExecutionResult? Result, string? Error)> GenerateChartAsync(
        string userId,
        bool isAdmin,
        ChartPreviewRequest req,
        CancellationToken ct = default)
    {
        var cfg = req.ChartConfig;
        if (cfg == null) return (null, "Chart configuration is required.");

        var chartType = (cfg.ChartType ?? "column").Trim().ToLowerInvariant();
        if (!AllowedChartTypes.Contains(chartType))
            return (null, $"Unsupported chart type: {cfg.ChartType}");

        var agg = (cfg.Aggregation ?? "count").Trim().ToLowerInvariant();
        if (!AllowedAggregations.Contains(agg))
            return (null, $"Unsupported aggregation: {cfg.Aggregation}");

        var targetModule = (req.ModuleType ?? "accounts").Trim().ToLowerInvariant();
        if (targetModule == "all")
        {
            targetModule = (cfg.SectionModule ?? "accounts").Trim().ToLowerInvariant();
        }

        if (!_providers.TryGetValue(targetModule, out var provider))
            return (null, $"Unsupported module for chart: {targetModule}");

        var allCols = ReportColumnRegistry.GetColumns(targetModule);
        var colMap = allCols.ToDictionary(c => c.Key, StringComparer.OrdinalIgnoreCase);

        var xKey = StripPrefix(cfg.XField);
        if (!colMap.TryGetValue(xKey, out var xCol))
            return (null, $"Invalid X-axis field: {cfg.XField}");

        var yKey = string.IsNullOrWhiteSpace(cfg.YField) ? null : StripPrefix(cfg.YField);
        ReportColumnDef? yCol = null;
        if (yKey != null && !colMap.TryGetValue(yKey, out yCol))
            return (null, $"Invalid Y-axis field: {cfg.YField}");

        if (agg != "count" && (yCol == null || yCol.DataType is not ("currency" or "number" or "percent")))
            return (null, $"Aggregation '{agg}' requires a numeric/currency Y-axis field.");

        var groupKey = string.IsNullOrWhiteSpace(cfg.GroupField) ? null : StripPrefix(cfg.GroupField);
        if (groupKey != null && !colMap.ContainsKey(groupKey))
            return (null, $"Invalid grouping field: {cfg.GroupField}");

        var selectedKeys = new List<string> { xCol.Key };
        if (yCol != null && !selectedKeys.Contains(yCol.Key)) selectedKeys.Add(yCol.Key);
        if (groupKey != null && !selectedKeys.Contains(groupKey)) selectedKeys.Add(groupKey);

        IReadOnlyList<string>? groupOwnerIds = null;
        if (req.GroupFilters is { Count: > 0 })
        {
            var gIds = req.GroupFilters.Where(g => !string.IsNullOrWhiteSpace(g)).ToList();
            if (gIds.Count > 0)
            {
                groupOwnerIds = await _db.UserGroupMembers
                    .AsNoTracking()
                    .Where(m => m.Status == "Active" && gIds.Contains(m.GroupId))
                    .Select(m => m.UserId)
                    .Distinct()
                    .ToListAsync(ct);
            }
        }

        var previewReq = new ReportPreviewRequest(
            targetModule,
            req.DateField,
            req.StartDate,
            req.EndDate,
            "custom",
            selectedKeys,
            req.OwnerFilters,
            req.GroupFilters,
            1,
            2000);

        var execResult = await provider.ExecuteAsync(userId, isAdmin, previewReq, groupOwnerIds, ct);

        var seriesSet = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var grouped = execResult.Rows.GroupBy(r => FormatGroupLabel(r.GetValueOrDefault(xCol.Key), xCol.DataType));

        var points = new List<ChartDataPoint>();
        foreach (var g in grouped.Take(50))
        {
            var vals = g.Select(r => yCol != null ? ToDouble(r.GetValueOrDefault(yCol.Key)) : 1.0).ToList();
            var aggVal = ComputeAgg(vals, agg);

            Dictionary<string, double>? seriesDict = null;
            if (groupKey != null)
            {
                seriesDict = new Dictionary<string, double>();
                foreach (var sg in g.GroupBy(r => FormatGroupLabel(r.GetValueOrDefault(groupKey), "text")))
                {
                    seriesSet.Add(sg.Key);
                    var sVals = sg.Select(r => yCol != null ? ToDouble(r.GetValueOrDefault(yCol.Key)) : 1.0).ToList();
                    seriesDict[sg.Key] = ComputeAgg(sVals, agg);
                }
            }

            double? xNum = xCol.DataType is "currency" or "number" or "percent"
                ? ToDouble(g.First().GetValueOrDefault(xCol.Key))
                : null;

            points.Add(new ChartDataPoint(g.Key, Math.Round(aggVal, 2), seriesDict, xNum));
        }

        return (new ChartExecutionResult(cfg, seriesSet.ToList(), points), null);
    }

    private static string StripPrefix(string field) =>
        field.Contains('.') ? field.Split('.', 2)[1] : field;

    private static string FormatGroupLabel(object? val, string dataType)
    {
        if (val == null) return "Unspecified";
        if (val is DateTime dt) return dt.AddHours(5.5).ToString("dd MMM yyyy", CultureInfo.InvariantCulture);
        var s = val.ToString()?.Trim();
        return string.IsNullOrWhiteSpace(s) ? "Unspecified" : s;
    }

    private static double ToDouble(object? val)
    {
        if (val == null) return 0;
        if (double.TryParse(val.ToString(), NumberStyles.Any, CultureInfo.InvariantCulture, out var d))
            return d;
        return 0;
    }

    private static double ComputeAgg(List<double> vals, string agg) =>
        vals.Count == 0
            ? 0
            : agg switch
            {
                "sum" => vals.Sum(),
                "avg" => vals.Average(),
                "min" => vals.Min(),
                "max" => vals.Max(),
                _ => vals.Count
            };
}
