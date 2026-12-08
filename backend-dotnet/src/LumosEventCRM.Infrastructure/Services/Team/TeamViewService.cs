using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Team;

public sealed record TeamGroupSummaryDto(
    string Id,
    string GroupName,
    string CompanyName,
    string Designation,
    string State,
    string City,
    string? Description,
    string Status,
    int MemberCount
);

public sealed record TeamMemberDto(
    string UserId,
    string Name,
    string Email,
    string Designation,
    string State,
    string City,
    bool IsOnline,
    DateTime? LastActiveAt,
    int TasksTotal = 0,
    int TasksCompleted = 0
);

public sealed record TeamBoardGroupDto(
    string Id,
    string GroupName,
    string CompanyName,
    string Designation,
    string Status,
    int MemberCount,
    IReadOnlyList<TeamMemberDto> Members
);

public interface ITeamViewService
{
    Task<IReadOnlyList<TeamGroupSummaryDto>> GetPermittedGroupsAsync(string userId, bool isAdmin, CancellationToken ct);
    Task<IReadOnlyList<TeamMemberDto>> GetGroupMembersAsync(string groupId, string userId, bool isAdmin, CancellationToken ct);
    Task<IReadOnlyList<TeamBoardGroupDto>> GetBoardAsync(string userId, bool isAdmin, CancellationToken ct);
}

public class TeamViewService : ITeamViewService
{
    private readonly AppDbContext _db;

    public TeamViewService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IReadOnlyList<TeamGroupSummaryDto>> GetPermittedGroupsAsync(
        string userId, bool isAdmin, CancellationToken ct)
    {
        var query = _db.UserGroups.AsNoTracking().AsQueryable();

        if (!isAdmin)
        {
            query = query.Where(g =>
                g.Status == "Active" &&
                g.Members.Any(m => m.UserId == userId && m.Status == "Active"));
        }

        return await query
            .OrderBy(g => g.GroupName)
            .Select(g => new TeamGroupSummaryDto(
                g.Id,
                g.GroupName,
                g.CompanyName,
                g.Designation,
                g.State,
                g.City,
                g.Description,
                g.Status,
                g.Members.Count(m => m.Status == "Active")
            ))
            .ToListAsync(ct);
    }

    public async Task<IReadOnlyList<TeamMemberDto>> GetGroupMembersAsync(
        string groupId, string userId, bool isAdmin, CancellationToken ct)
    {
        if (!isAdmin)
        {
            var canAccess = await _db.UserGroups.AsNoTracking()
                .AnyAsync(g =>
                    g.Id == groupId &&
                    g.Status == "Active" &&
                    g.Members.Any(m => m.UserId == userId && m.Status == "Active"), ct);

            if (!canAccess)
                throw new UnauthorizedAccessException("You do not have access to this group.");
        }

        var activeSessions = isAdmin
            ? await _db.Sessions.AsNoTracking()
                .Where(s => s.IsValid)
                .GroupBy(s => s.UserId)
                .Select(g => new { UserId = g.Key, LastActive = g.Max(x => x.UpdatedAt) })
                .ToDictionaryAsync(x => x.UserId, x => (DateTime?)x.LastActive, ct)
            : new Dictionary<string, DateTime?>();

        var members = await (
            from m in _db.UserGroupMembers.AsNoTracking()
            join u in _db.Users.AsNoTracking() on m.UserId equals u.Id
            where m.GroupId == groupId && m.Status == "Active"
            orderby u.Name
            select new
            {
                u.Id,
                u.Name,
                u.Email,
                u.Department
            }
        ).ToListAsync(ct);

        return members.Select(m =>
        {
            activeSessions.TryGetValue(m.Id, out var lastActive);
            return new TeamMemberDto(
                m.Id,
                m.Name,
                m.Email,
                m.Department,
                string.Empty,
                string.Empty,
                isAdmin && lastActive.HasValue,
                isAdmin ? lastActive : null
            );
        }).ToList();
    }

    public async Task<IReadOnlyList<TeamBoardGroupDto>> GetBoardAsync(
        string userId, bool isAdmin, CancellationToken ct)
    {
        var groups = await GetPermittedGroupsAsync(userId, isAdmin, ct);
        if (groups.Count == 0) return Array.Empty<TeamBoardGroupDto>();

        var groupIds = groups.Select(g => g.Id).ToList();

        var memberRows = await (
            from m in _db.UserGroupMembers.AsNoTracking()
            join u in _db.Users.AsNoTracking() on m.UserId equals u.Id
            where groupIds.Contains(m.GroupId)
                  && m.Status == "Active"
                  && (isAdmin || m.UserId == userId)
            orderby u.Name
            select new
            {
                m.GroupId,
                u.Id,
                u.Name,
                u.Email,
                u.Department
            }
        ).ToListAsync(ct);

        var visibleUserIds = memberRows.Select(x => x.Id).Distinct().ToList();

        var activeSessions = visibleUserIds.Count == 0
            ? new Dictionary<string, DateTime?>()
            : await _db.Sessions.AsNoTracking()
                .Where(s => s.IsValid && visibleUserIds.Contains(s.UserId))
                .GroupBy(s => s.UserId)
                .Select(g => new { UserId = g.Key, LastActive = g.Max(x => x.UpdatedAt) })
                .ToDictionaryAsync(x => x.UserId, x => (DateTime?)x.LastActive, ct);

        var taskStats = visibleUserIds.Count == 0
            ? new Dictionary<string, (int Total, int Completed)>()
            : (await _db.CrmReminders.AsNoTracking()
                .Where(r => r.AssignedToUserId != null && visibleUserIds.Contains(r.AssignedToUserId))
                .GroupBy(r => r.AssignedToUserId!)
                .Select(g => new
                {
                    UserId = g.Key,
                    Total = g.Count(),
                    Completed = g.Count(r => r.Status == "Completed")
                })
                .ToListAsync(ct))
                .ToDictionary(x => x.UserId, x => (x.Total, x.Completed));

        var byGroup = memberRows
            .GroupBy(x => x.GroupId)
            .ToDictionary(
                g => g.Key,
                g => g.Select(m =>
                {
                    activeSessions.TryGetValue(m.Id, out var lastActive);
                    taskStats.TryGetValue(m.Id, out var t);
                    return new TeamMemberDto(
                        m.Id,
                        m.Name,
                        m.Email,
                        m.Department,
                        string.Empty,
                        string.Empty,
                        lastActive.HasValue,
                        lastActive,
                        t.Total,
                        t.Completed
                    );
                }).ToList()
            );

        return groups.Select(g =>
        {
            var members = byGroup.GetValueOrDefault(g.Id) ?? new List<TeamMemberDto>();
            return new TeamBoardGroupDto(
                g.Id,
                g.GroupName,
                g.CompanyName,
                g.Designation,
                g.Status,
                isAdmin ? g.MemberCount : members.Count,
                members
            );
        }).ToList();
    }
}
