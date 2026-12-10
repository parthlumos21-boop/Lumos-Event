using System.Globalization;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Graphs;

public sealed record GraphFilterRule(string Field, string Operator, string? Value, string? Value2 = null);

public sealed record GraphConfigDto(
    string XField,
    string? YField,
    string? GroupByField,
    string Aggregation, // count | count_distinct | sum | avg | min | max
    string? SortBy = "value_desc", // value_desc | value_asc | label_asc
    int? TopN = null,
    bool ShowLegend = true,
    bool ShowLabels = false,
    bool ShowGrid = true,
    string? Color = "#31747d",
    string? NumberFormat = "number"); // number | currency

public sealed record GraphPreviewRequest(
    string DataSource,
    string ChartType,
    GraphConfigDto Config,
    List<GraphFilterRule>? Filters = null,
    DateOnly? StartDate = null,
    DateOnly? EndDate = null);

public sealed record GraphSeriesPoint(
    string Name,
    double Value,
    Dictionary<string, double>? Series = null,
    double? XNumeric = null);

public sealed record GraphExecutionResult(
    string ChartType,
    GraphConfigDto Config,
    IReadOnlyList<string> SeriesKeys,
    IReadOnlyList<GraphSeriesPoint> Data,
    double KpiTotal);

public interface IGraphQueryService
{
    Task<(GraphExecutionResult? Result, string? Error)> ExecuteAsync(
        string userId,
        bool isAdmin,
        GraphPreviewRequest req,
        CancellationToken ct = default);
}

public class GraphQueryService : IGraphQueryService
{
    private static readonly HashSet<string> AllowedAggs = new(StringComparer.OrdinalIgnoreCase)
    {
        "count", "count_distinct", "sum", "avg", "min", "max"
    };

    private readonly AppDbContext _db;

    public GraphQueryService(AppDbContext db) => _db = db;

    public async Task<(GraphExecutionResult? Result, string? Error)> ExecuteAsync(
        string userId,
        bool isAdmin,
        GraphPreviewRequest req,
        CancellationToken ct = default)
    {
        var ds = (req.DataSource ?? string.Empty).Trim().ToLowerInvariant();
        var fields = GraphDataSourceRegistry.GetFields(ds);
        if (fields.Count == 0) return (null, $"Unsupported data source: {req.DataSource}");

        var fieldMap = fields.ToDictionary(f => f.Key, StringComparer.OrdinalIgnoreCase);
        if (!fieldMap.TryGetValue(req.Config.XField ?? string.Empty, out var xField))
            return (null, $"Invalid X-Axis field: {req.Config.XField}");

        var agg = (req.Config.Aggregation ?? "count").Trim().ToLowerInvariant();
        if (!AllowedAggs.Contains(agg))
            return (null, $"Unsupported aggregation: {req.Config.Aggregation}");

        GraphFieldDef? yField = null;
        if (!string.IsNullOrWhiteSpace(req.Config.YField))
        {
            if (!fieldMap.TryGetValue(req.Config.YField, out yField))
                return (null, $"Invalid Y-Axis field: {req.Config.YField}");
        }

        if (agg is "sum" or "avg" or "min" or "max" &&
            (yField == null || yField.DataType is not ("currency" or "number" or "percent")))
        {
            return (null, $"Aggregation '{agg}' requires a numeric/currency Y-Axis field.");
        }

        GraphFieldDef? groupField = null;
        if (!string.IsNullOrWhiteSpace(req.Config.GroupByField))
        {
            if (!fieldMap.TryGetValue(req.Config.GroupByField, out groupField))
                return (null, $"Invalid Group By field: {req.Config.GroupByField}");
        }

        var startUtc = req.StartDate.HasValue
            ? DateTime.SpecifyKind(req.StartDate.Value.ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc)
            : (DateTime?)null;
        var endUtc = req.EndDate.HasValue
            ? DateTime.SpecifyKind(req.EndDate.Value.AddDays(1).ToDateTime(TimeOnly.MinValue), DateTimeKind.Utc)
            : (DateTime?)null;

        var rows = ds switch
        {
            "leads" => await FetchLeadsAsync(userId, isAdmin, startUtc, endUtc, ct),
            "deals" => await FetchDealsAsync(userId, isAdmin, startUtc, endUtc, ct),
            "quotations" => await FetchQuotationsAsync(userId, isAdmin, startUtc, endUtc, ct),
            _ => new List<Dictionary<string, object?>>()
        };

        // Apply metadata-validated filters
        if (req.Filters is { Count: > 0 })
        {
            rows = rows.Where(r => MatchesAllFilters(r, req.Filters, fieldMap)).ToList();
        }

        var seriesKeys = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var grouped = rows.GroupBy(r => FormatLabel(r.GetValueOrDefault(xField.Key)));
        var points = new List<GraphSeriesPoint>();

        foreach (var g in grouped)
        {
            var val = ComputeAgg(g, yField?.Key, agg);
            Dictionary<string, double>? seriesDict = null;
            if (groupField != null)
            {
                seriesDict = new Dictionary<string, double>();
                foreach (var sg in g.GroupBy(r => FormatLabel(r.GetValueOrDefault(groupField.Key))))
                {
                    seriesKeys.Add(sg.Key);
                    seriesDict[sg.Key] = Math.Round(ComputeAgg(sg, yField?.Key, agg), 2);
                }
            }

            double? xNum = xField.DataType is "currency" or "number" or "percent"
                ? ToDouble(g.First().GetValueOrDefault(xField.Key))
                : null;

            points.Add(new GraphSeriesPoint(g.Key, Math.Round(val, 2), seriesDict, xNum));
        }

        points = (req.Config.SortBy ?? "value_desc").ToLowerInvariant() switch
        {
            "value_asc" => points.OrderBy(p => p.Value).ToList(),
            "label_asc" => points.OrderBy(p => p.Name).ToList(),
            _ => points.OrderByDescending(p => p.Value).ToList()
        };

        if (req.Config.TopN is > 0)
            points = points.Take(req.Config.TopN.Value).ToList();
        else if (points.Count > 50)
            points = points.Take(50).ToList();

        var kpiTotal = points.Sum(p => p.Value);
        return (new GraphExecutionResult(req.ChartType, req.Config, seriesKeys.ToList(), points, Math.Round(kpiTotal, 2)), null);
    }

    private async Task<List<Dictionary<string, object?>>> FetchLeadsAsync(
        string userId, bool isAdmin, DateTime? startUtc, DateTime? endUtc, CancellationToken ct)
    {
        var q = _db.Leads.AsNoTracking().Where(x => !x.IsDeleted);
        if (!isAdmin) q = q.Where(x => x.OwnerUserId == userId || x.CreatedBy == userId);
        if (startUtc.HasValue) q = q.Where(x => x.CreatedAt >= startUtc);
        if (endUtc.HasValue) q = q.Where(x => x.CreatedAt < endUtc);

        var list = await q.Take(5000).ToListAsync(ct);
        return list.Select(r => new Dictionary<string, object?>
        {
            ["accountName"] = r.AccountName,
            ["accountOwner"] = r.AccountOwner,
            ["accountCategory"] = r.AccountCategory,
            ["accountSource"] = r.AccountSource,
            ["industryType"] = r.IndustryType,
            ["customerType"] = r.CustomerType,
            ["customerPriority"] = r.CustomerPriority,
            ["state"] = r.State,
            ["city"] = r.City,
            ["status"] = r.Status,
            ["dealValue"] = r.DealValue,
            ["poValue"] = r.PoValue,
            ["probability"] = r.Probability,
            ["accountDate"] = r.AccountDate,
            ["createdAt"] = r.CreatedAt
        }).ToList();
    }

    private async Task<List<Dictionary<string, object?>>> FetchDealsAsync(
        string userId, bool isAdmin, DateTime? startUtc, DateTime? endUtc, CancellationToken ct)
    {
        var q = _db.Deals.AsNoTracking().Where(x => !x.IsDeleted);
        if (!isAdmin) q = q.Where(x => x.OwnerUserId == userId || x.CreatedBy == userId);
        if (startUtc.HasValue) q = q.Where(x => x.CreatedAt >= startUtc);
        if (endUtc.HasValue) q = q.Where(x => x.CreatedAt < endUtc);

        var list = await q.Take(5000).ToListAsync(ct);
        return list.Select(r => new Dictionary<string, object?>
        {
            ["dealName"] = r.DealName,
            ["linkedAccountName"] = r.LinkedAccountName ?? r.CustomerName,
            ["dealOwner"] = r.DealOwner,
            ["dealType"] = r.DealType,
            ["productCategory"] = r.ProductCategory,
            ["state"] = r.State,
            ["city"] = r.City,
            ["status"] = r.Status,
            ["quotationStatus"] = r.QuotationStatus,
            ["orderStatus"] = r.OrderStatus,
            ["dealValue"] = r.DealValue,
            ["poValue"] = r.PoValue,
            ["probability"] = r.Probability,
            ["dealDate"] = r.DealDate,
            ["expectedClosureDate"] = r.ExpectedClosureDate,
            ["createdAt"] = r.CreatedAt
        }).ToList();
    }

    private async Task<List<Dictionary<string, object?>>> FetchQuotationsAsync(
        string userId, bool isAdmin, DateTime? startUtc, DateTime? endUtc, CancellationToken ct)
    {
        var q = _db.CrmQuotations.AsNoTracking();
        if (!isAdmin) q = q.Where(x => x.CreatedBy == userId);
        if (startUtc.HasValue) q = q.Where(x => x.CreatedAt >= startUtc);
        if (endUtc.HasValue) q = q.Where(x => x.CreatedAt < endUtc);

        var list = await q.Take(5000).ToListAsync(ct);
        return list.Select(r => new Dictionary<string, object?>
        {
            ["quotationNumber"] = r.QuotationNumber,
            ["customerName"] = r.CustomerName,
            ["accountOwner"] = r.AccountOwner ?? r.SelectedAccountOwner ?? r.CreatedByName,
            ["revisionCode"] = r.RevisionCode,
            ["quotationStatus"] = r.QuotationStatus,
            ["status"] = r.Status,
            ["subTotal"] = r.SubTotal,
            ["taxAmount"] = r.TaxAmount,
            ["totalAmount"] = r.TotalAmount,
            ["validUntil"] = r.ValidUntil,
            ["createdAt"] = r.CreatedAt
        }).ToList();
    }

    private static bool MatchesAllFilters(
        Dictionary<string, object?> row,
        List<GraphFilterRule> filters,
        Dictionary<string, GraphFieldDef> fieldMap)
    {
        foreach (var f in filters)
        {
            if (!fieldMap.ContainsKey(f.Field)) continue;
            var raw = row.GetValueOrDefault(f.Field);
            var str = raw?.ToString()?.Trim() ?? string.Empty;
            var val = f.Value?.Trim() ?? string.Empty;

            var match = (f.Operator ?? "equals").ToLowerInvariant() switch
            {
                "equals" => string.Equals(str, val, StringComparison.OrdinalIgnoreCase),
                "not_equals" => !string.Equals(str, val, StringComparison.OrdinalIgnoreCase),
                "contains" => str.Contains(val, StringComparison.OrdinalIgnoreCase),
                "not_contains" => !str.Contains(val, StringComparison.OrdinalIgnoreCase),
                "is_empty" => string.IsNullOrWhiteSpace(str),
                "is_not_empty" => !string.IsNullOrWhiteSpace(str),
                "greater_than" => ToDouble(raw) > ToDouble(val),
                "less_than" => ToDouble(raw) < ToDouble(val),
                "between" => ToDouble(raw) >= ToDouble(val) && ToDouble(raw) <= ToDouble(f.Value2),
                _ => true
            };
            if (!match) return false;
        }
        return true;
    }

    private static string FormatLabel(object? val)
    {
        if (val == null) return "Unspecified";
        if (val is DateTime dt) return dt.AddHours(5.5).ToString("dd MMM yyyy", CultureInfo.InvariantCulture);
        var s = val.ToString()?.Trim();
        return string.IsNullOrWhiteSpace(s) ? "Unspecified" : s;
    }

    private static double ToDouble(object? val) =>
        val != null && double.TryParse(val.ToString(), NumberStyles.Any, CultureInfo.InvariantCulture, out var d) ? d : 0;

    private static double ComputeAgg(IEnumerable<Dictionary<string, object?>> rows, string? yKey, string agg)
    {
        if (agg == "count") return rows.Count();
        if (agg == "count_distinct")
            return yKey == null ? rows.Count() : rows.Select(r => r.GetValueOrDefault(yKey)?.ToString()).Distinct().Count();

        var vals = rows.Select(r => ToDouble(yKey != null ? r.GetValueOrDefault(yKey) : null)).ToList();
        if (vals.Count == 0) return 0;
        return agg switch
        {
            "sum" => vals.Sum(),
            "avg" => vals.Average(),
            "min" => vals.Min(),
            "max" => vals.Max(),
            _ => vals.Count
        };
    }
}
