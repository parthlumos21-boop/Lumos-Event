using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Dashboard;

public sealed record DashboardOverviewDto(
    int TotalAccounts,
    int TotalDeals,
    decimal PipelineValue,
    decimal PoValue,
    int PendingQuotations
);

public sealed record SalesOverviewItemDto(string Key, string Label, int Count);

public sealed record TasksSummaryDto(int Overdue, int DueToday, int Upcoming, int Completed);

public sealed record UpcomingReminderItemDto(
    string Id,
    string Title,
    DateTime RemindAt,
    string Status,
    string EntityType,
    string EntityId
);

public sealed record PaginatedResultDto<T>(IReadOnlyList<T> Items, int Total, int Page, int PageSize);

public sealed record ActivityTimelineItemDto(
    string Id,
    string Tab,
    string Title,
    string? Notes,
    string EntityType,
    string EntityId,
    string Actor,
    DateTime CreatedAt
);

public sealed record CommunicationsSummaryDto(
    int UnreadMessages,
    int NewCommunications,
    int RecentInteractions,
    IReadOnlyList<CommunicationPreviewDto> Latest
);

public sealed record CommunicationPreviewDto(string Id, string Sender, string Preview, DateTime CreatedAt);

public sealed record AttentionItemDto(string Key, string Label, int Count);

public sealed record EmployeeOverviewRowDto(
    string EmployeeId,
    string EmployeeName,
    int Accounts,
    int Deals,
    decimal PipelineValue,
    decimal PoValue,
    int PendingTasks
);

public sealed record RecentActivityItemDto(string Id, string Title, string Actor, DateTime CreatedAt);

public sealed record RecentRecordItemDto(
    string Id,
    string RecordType,
    string RecordNumber,
    string Owner,
    string Status,
    DateTime UpdatedAt
);

public sealed record CrmDashboardSummaryDto(
    DashboardOverviewDto Overview,
    IReadOnlyList<SalesOverviewItemDto> SalesOverview,
    TasksSummaryDto Tasks,
    IReadOnlyList<UpcomingReminderItemDto> UpcomingReminders,
    CommunicationsSummaryDto Communications,
    IReadOnlyList<AttentionItemDto> AttentionRequired,
    IReadOnlyList<EmployeeOverviewRowDto>? EmployeeOverview,
    IReadOnlyList<RecentActivityItemDto> RecentActivities,
    IReadOnlyList<RecentRecordItemDto> RecentRecords
);

public interface ICrmDashboardService
{
    Task<CrmDashboardSummaryDto> GetSummaryAsync(
        string userId,
        bool isAdmin,
        DateTime? from,
        DateTime? to,
        string? employeeId,
        CancellationToken ct);

    Task<PaginatedResultDto<ActivityTimelineItemDto>> GetActivitiesAsync(
        string userId,
        bool isAdmin,
        DateTime? from,
        DateTime? to,
        string? employeeId,
        int page,
        int pageSize,
        CancellationToken ct);

    Task<PaginatedResultDto<RecentRecordItemDto>> GetRecentRecordsAsync(
        string userId,
        bool isAdmin,
        DateTime? from,
        DateTime? to,
        string? employeeId,
        int page,
        int pageSize,
        CancellationToken ct);
}

public class CrmDashboardService : ICrmDashboardService
{
    private readonly AppDbContext _db;

    public CrmDashboardService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<CrmDashboardSummaryDto> GetSummaryAsync(
        string userId,
        bool isAdmin,
        DateTime? from,
        DateTime? to,
        string? employeeId,
        CancellationToken ct)
    {
        var now = DateTime.UtcNow;
        var todayStart = now.Date;
        var todayEnd = todayStart.AddDays(1);

        var effectiveEmployeeId = isAdmin
            ? (string.IsNullOrWhiteSpace(employeeId) ? null : employeeId.Trim())
            : userId;

        var leadsQuery = _db.Leads.AsNoTracking().AsQueryable();
        var dealsQuery = _db.Deals.AsNoTracking().AsQueryable();
        var quotesQuery = _db.CrmQuotations.AsNoTracking().AsQueryable();
        var remindersQuery = _db.CrmReminders.AsNoTracking().AsQueryable();
        var activitiesQuery = _db.CrmActivities.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(effectiveEmployeeId))
        {
            leadsQuery = leadsQuery.Where(l => l.OwnerUserId == effectiveEmployeeId || l.CreatedBy == effectiveEmployeeId);
            dealsQuery = dealsQuery.Where(d => d.OwnerUserId == effectiveEmployeeId || d.CreatedBy == effectiveEmployeeId);
            quotesQuery = quotesQuery.Where(q => q.CreatedBy == effectiveEmployeeId);
            remindersQuery = remindersQuery.Where(r => r.AssignedToUserId == effectiveEmployeeId || r.CreatedBy == effectiveEmployeeId);
            activitiesQuery = activitiesQuery.Where(a => a.CreatedBy == effectiveEmployeeId);
        }

        if (from.HasValue)
        {
            var f = DateTime.SpecifyKind(from.Value.Date, DateTimeKind.Utc);
            leadsQuery = leadsQuery.Where(l => l.CreatedAt >= f);
            dealsQuery = dealsQuery.Where(d => d.CreatedAt >= f);
            activitiesQuery = activitiesQuery.Where(a => a.CreatedAt >= f);
        }

        if (to.HasValue)
        {
            var t = DateTime.SpecifyKind(to.Value.Date.AddDays(1), DateTimeKind.Utc);
            leadsQuery = leadsQuery.Where(l => l.CreatedAt < t);
            dealsQuery = dealsQuery.Where(d => d.CreatedAt < t);
            activitiesQuery = activitiesQuery.Where(a => a.CreatedAt < t);
        }

        var totalAccounts = await leadsQuery.CountAsync(ct);
        var totalDeals = await dealsQuery.CountAsync(ct);

        var dealStats = await dealsQuery
            .GroupBy(d => d.Status ?? "new")
            .Select(g => new
            {
                Status = g.Key,
                Count = g.Count(),
                TotalValue = g.Sum(x => (decimal)x.DealValue),
                PoValue = g.Sum(x => (decimal)x.PoValue)
            })
            .ToListAsync(ct);

        var pipelineValue = dealStats
            .Where(s => s.Status != "rejected" && s.Status != "not_quoted")
            .Sum(s => s.TotalValue);
        var poValue = dealStats
            .Where(s => s.Status == "convert_to_po")
            .Sum(s => s.PoValue > 0 ? s.PoValue : s.TotalValue);

        var pendingQuotations = await quotesQuery
            .Where(q => q.Status == "Pending" || q.Status == "Draft" || q.Status == "pending")
            .CountAsync(ct);

        var overview = new DashboardOverviewDto(
            totalAccounts,
            totalDeals,
            pipelineValue,
            poValue,
            pendingQuotations
        );

        int CountFor(params string[] keys) =>
            dealStats.Where(s => keys.Contains(s.Status, StringComparer.OrdinalIgnoreCase)).Sum(s => s.Count);

        var salesOverview = new List<SalesOverviewItemDto>
        {
            new("new", "New", CountFor("new")),
            new("in_progress", "In Progress", CountFor("priority_1", "priority_2", "follow_up", "technical_offer", "commercial_offer")),
            new("quotation_sent", "Quotation Sent", CountFor("quotation_sent")),
            new("quote_revision", "Quote Revision", CountFor("quote_revision")),
            new("convert_to_po", "Order Confirmed", CountFor("order_received", "convert_to_po"))
        };

        var overdue = await remindersQuery.CountAsync(r => r.Status != "Completed" && r.RemindAt < todayStart, ct);
        var dueToday = await remindersQuery.CountAsync(r => r.Status != "Completed" && r.RemindAt >= todayStart && r.RemindAt < todayEnd, ct);
        var upcoming = await remindersQuery.CountAsync(r => r.Status != "Completed" && r.RemindAt >= todayEnd, ct);
        var completed = await remindersQuery.CountAsync(r => r.Status == "Completed", ct);
        var tasks = new TasksSummaryDto(overdue, dueToday, upcoming, completed);

        var upcomingReminders = await remindersQuery
            .Where(r => r.Status != "Completed")
            .OrderBy(r => r.RemindAt)
            .Take(5)
            .Select(r => new UpcomingReminderItemDto(
                r.Id,
                r.Title,
                r.RemindAt,
                r.RemindAt < todayStart ? "Overdue" : (r.RemindAt < todayEnd ? "Due Today" : "Upcoming"),
                r.EntityType,
                r.EntityId
            ))
            .ToListAsync(ct);

        var latestComms = await activitiesQuery
            .OrderByDescending(a => a.CreatedAt)
            .Take(5)
            .Select(a => new CommunicationPreviewDto(
                a.Id,
                a.CreatedByName ?? "User",
                a.Title,
                a.CreatedAt
            ))
            .ToListAsync(ct);

        var recentInteractions = await activitiesQuery.CountAsync(ct);
        var communications = new CommunicationsSummaryDto(
            Math.Min(latestComms.Count, 5),
            latestComms.Count,
            recentInteractions,
            latestComms
        );

        var attentionRequired = new List<AttentionItemDto>
        {
            new("pending_followups", "Pending Follow-ups", overdue + dueToday),
            new("pending_quotations", "Pending Quotations", pendingQuotations),
            new("inactive_deals", "Inactive Deals", CountFor("not_quoted"))
        };

        IReadOnlyList<EmployeeOverviewRowDto>? employeeOverview = null;
        if (isAdmin)
        {
            var employees = await _db.Users
                .AsNoTracking()
                .OrderBy(u => u.Name)
                .Take(20)
                .Select(u => new { u.Id, u.Name })
                .ToListAsync(ct);

            var empIds = employees.Select(e => e.Id).ToList();
            var accCounts = await _db.Leads.AsNoTracking()
                .Where(l => l.OwnerUserId != null && empIds.Contains(l.OwnerUserId))
                .GroupBy(l => l.OwnerUserId!)
                .Select(g => new { OwnerId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.OwnerId, x => x.Count, ct);

            var dealByEmp = await _db.Deals.AsNoTracking()
                .Where(d => d.OwnerUserId != null && empIds.Contains(d.OwnerUserId))
                .GroupBy(d => d.OwnerUserId!)
                .Select(g => new
                {
                    OwnerId = g.Key,
                    Count = g.Count(),
                    Pipeline = g.Sum(x => (decimal)x.DealValue),
                    Po = g.Where(x => x.Status == "convert_to_po").Sum(x => (decimal)(x.PoValue > 0 ? x.PoValue : x.DealValue))
                })
                .ToDictionaryAsync(x => x.OwnerId, ct);

            var taskByEmp = await _db.CrmReminders.AsNoTracking()
                .Where(r => r.AssignedToUserId != null && empIds.Contains(r.AssignedToUserId) && r.Status != "Completed")
                .GroupBy(r => r.AssignedToUserId!)
                .Select(g => new { OwnerId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.OwnerId, x => x.Count, ct);

            employeeOverview = employees.Select(e =>
            {
                dealByEmp.TryGetValue(e.Id, out var dInfo);
                return new EmployeeOverviewRowDto(
                    e.Id,
                    e.Name,
                    accCounts.GetValueOrDefault(e.Id, 0),
                    dInfo?.Count ?? 0,
                    dInfo?.Pipeline ?? 0m,
                    dInfo?.Po ?? 0m,
                    taskByEmp.GetValueOrDefault(e.Id, 0)
                );
            }).ToList();
        }

        var recentActivities = await activitiesQuery
            .OrderByDescending(a => a.CreatedAt)
            .Take(6)
            .Select(a => new RecentActivityItemDto(a.Id, a.Title, a.CreatedByName ?? "User", a.CreatedAt))
            .ToListAsync(ct);

        var recentLeads = await leadsQuery
            .OrderByDescending(l => l.UpdatedAt)
            .Take(5)
            .Select(l => new RecentRecordItemDto(
                l.Id,
                "Account",
                l.AccountNumber ?? l.AccountName,
                l.AccountOwner ?? "-",
                l.Status ?? "new",
                l.UpdatedAt
            ))
            .ToListAsync(ct);

        var recentDeals = await dealsQuery
            .OrderByDescending(d => d.UpdatedAt)
            .Take(5)
            .Select(d => new RecentRecordItemDto(
                d.Id,
                "Deal",
                d.DealNumber ?? d.DealName,
                d.DealOwner ?? "-",
                d.Status ?? "new",
                d.UpdatedAt
            ))
            .ToListAsync(ct);

        var recentRecords = recentLeads
            .Concat(recentDeals)
            .OrderByDescending(r => r.UpdatedAt)
            .Take(8)
            .ToList();

        return new CrmDashboardSummaryDto(
            overview,
            salesOverview,
            tasks,
            upcomingReminders,
            communications,
            attentionRequired,
            employeeOverview,
            recentActivities,
            recentRecords
        );
    }

    public async Task<PaginatedResultDto<ActivityTimelineItemDto>> GetActivitiesAsync(
        string userId,
        bool isAdmin,
        DateTime? from,
        DateTime? to,
        string? employeeId,
        int page,
        int pageSize,
        CancellationToken ct)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 50);
        var effectiveEmployeeId = isAdmin
            ? (string.IsNullOrWhiteSpace(employeeId) ? null : employeeId.Trim())
            : userId;

        var query = _db.CrmActivities.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(effectiveEmployeeId))
            query = query.Where(a => a.CreatedBy == effectiveEmployeeId);
        if (from.HasValue)
            query = query.Where(a => a.CreatedAt >= DateTime.SpecifyKind(from.Value.Date, DateTimeKind.Utc));
        if (to.HasValue)
            query = query.Where(a => a.CreatedAt < DateTime.SpecifyKind(to.Value.Date.AddDays(1), DateTimeKind.Utc));

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(a => a.CreatedAt)
            .Skip((safePage - 1) * safeSize)
            .Take(safeSize)
            .Select(a => new ActivityTimelineItemDto(
                a.Id,
                a.Tab,
                a.Title,
                a.Notes,
                a.EntityType,
                a.EntityId,
                a.CreatedByName ?? "User",
                a.CreatedAt
            ))
            .ToListAsync(ct);

        return new PaginatedResultDto<ActivityTimelineItemDto>(items, total, safePage, safeSize);
    }

    public async Task<PaginatedResultDto<RecentRecordItemDto>> GetRecentRecordsAsync(
        string userId,
        bool isAdmin,
        DateTime? from,
        DateTime? to,
        string? employeeId,
        int page,
        int pageSize,
        CancellationToken ct)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 50);
        var effectiveEmployeeId = isAdmin
            ? (string.IsNullOrWhiteSpace(employeeId) ? null : employeeId.Trim())
            : userId;

        var leadsQuery = _db.Leads.AsNoTracking().AsQueryable();
        var dealsQuery = _db.Deals.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(effectiveEmployeeId))
        {
            leadsQuery = leadsQuery.Where(l => l.OwnerUserId == effectiveEmployeeId || l.CreatedBy == effectiveEmployeeId);
            dealsQuery = dealsQuery.Where(d => d.OwnerUserId == effectiveEmployeeId || d.CreatedBy == effectiveEmployeeId);
        }
        if (from.HasValue)
        {
            var f = DateTime.SpecifyKind(from.Value.Date, DateTimeKind.Utc);
            leadsQuery = leadsQuery.Where(l => l.UpdatedAt >= f);
            dealsQuery = dealsQuery.Where(d => d.UpdatedAt >= f);
        }
        if (to.HasValue)
        {
            var t = DateTime.SpecifyKind(to.Value.Date.AddDays(1), DateTimeKind.Utc);
            leadsQuery = leadsQuery.Where(l => l.UpdatedAt < t);
            dealsQuery = dealsQuery.Where(d => d.UpdatedAt < t);
        }

        var leads = await leadsQuery
            .OrderByDescending(l => l.UpdatedAt)
            .Take(safePage * safeSize)
            .Select(l => new RecentRecordItemDto(
                l.Id,
                "Account",
                l.AccountNumber ?? l.AccountName,
                l.AccountOwner ?? "-",
                l.Status ?? "new",
                l.UpdatedAt
            ))
            .ToListAsync(ct);

        var deals = await dealsQuery
            .OrderByDescending(d => d.UpdatedAt)
            .Take(safePage * safeSize)
            .Select(d => new RecentRecordItemDto(
                d.Id,
                "Deal",
                d.DealNumber ?? d.DealName,
                d.DealOwner ?? "-",
                d.Status ?? "new",
                d.UpdatedAt
            ))
            .ToListAsync(ct);

        var combined = leads.Concat(deals).OrderByDescending(r => r.UpdatedAt).ToList();
        var paged = combined.Skip((safePage - 1) * safeSize).Take(safeSize).ToList();
        return new PaginatedResultDto<RecentRecordItemDto>(paged, combined.Count, safePage, safeSize);
    }
}
