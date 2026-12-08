using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Services.Team;

public sealed record GroupMemberPreviewDto(string Id, string Name);

public sealed record UserGroupDto(
    string Id,
    string GroupName,
    int CompanyId,
    string CompanyName,
    string Role,
    string Designation,
    string State,
    string City,
    string? Description,
    string Status,
    int MemberCount,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    IReadOnlyList<GroupMemberPreviewDto>? MemberPreview = null
);

public sealed record UserGroupMemberDto(
    string Id,
    string UserId,
    string Name,
    string Email,
    string Role,
    string Department,
    string Status,
    DateTime AddedAt
);

public sealed record SaveUserGroupRequest(
    string GroupName,
    int CompanyId,
    string Role,
    string Designation,
    string State,
    string City,
    string? Description,
    IReadOnlyList<string>? MemberUserIds
);

public sealed record AddMembersRequest(IReadOnlyList<string> UserIds);
public sealed record UpdateGroupStatusRequest(string Status);

public interface IUserGroupService
{
    Task<(IReadOnlyList<UserGroupDto> Items, int Total)> ListAsync(
        string? search, int? companyId, string? role, string? memberRange, string? status, int page, int pageSize, CancellationToken ct);
    Task<UserGroupDto?> GetByIdAsync(string id, CancellationToken ct);
    Task<UserGroupDto> CreateAsync(string adminUserId, SaveUserGroupRequest req, CancellationToken ct);
    Task<UserGroupDto> UpdateAsync(string id, SaveUserGroupRequest req, CancellationToken ct);
    Task<IReadOnlyList<UserGroupMemberDto>> GetMembersAsync(string groupId, CancellationToken ct);
    Task AddMembersAsync(string groupId, string adminUserId, IReadOnlyList<string> userIds, CancellationToken ct);
    Task RemoveMemberAsync(string groupId, string userId, CancellationToken ct);
    Task UpdateStatusAsync(string id, string status, CancellationToken ct);
}

public class UserGroupService : IUserGroupService
{
    private readonly AppDbContext _db;

    public UserGroupService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<(IReadOnlyList<UserGroupDto> Items, int Total)> ListAsync(
        string? search, int? companyId, string? role, string? memberRange, string? status, int page, int pageSize, CancellationToken ct)
    {
        var safePage = Math.Max(1, page);
        var safeSize = Math.Clamp(pageSize, 1, 50);

        var query = _db.UserGroups.AsNoTracking().AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim().ToLower();
            query = query.Where(g =>
                g.GroupName.ToLower().Contains(s) ||
                (g.Description != null && g.Description.ToLower().Contains(s)));
        }
        if (companyId.HasValue)
            query = query.Where(g => g.CompanyId == companyId.Value);
        if (!string.IsNullOrWhiteSpace(role))
            query = query.Where(g => g.Role == role.Trim().ToLower());
        if (!string.IsNullOrWhiteSpace(status))
            query = query.Where(g => g.Status == status.Trim());
        if (memberRange == "1-5")
            query = query.Where(g => g.Members.Count(m => m.Status == "Active") >= 1 && g.Members.Count(m => m.Status == "Active") <= 5);
        else if (memberRange == "6-10")
            query = query.Where(g => g.Members.Count(m => m.Status == "Active") >= 6 && g.Members.Count(m => m.Status == "Active") <= 10);
        else if (memberRange == "10+")
            query = query.Where(g => g.Members.Count(m => m.Status == "Active") > 10);

        var total = await query.CountAsync(ct);
        var rows = await query
            .OrderByDescending(g => g.UpdatedAt)
            .Skip((safePage - 1) * safeSize)
            .Take(safeSize)
            .Select(g => new
            {
                g.Id,
                g.GroupName,
                g.CompanyId,
                g.CompanyName,
                g.Role,
                g.Designation,
                g.State,
                g.City,
                g.Description,
                g.Status,
                MemberCount = g.Members.Count(m => m.Status == "Active"),
                g.CreatedAt,
                g.UpdatedAt
            })
            .ToListAsync(ct);

        var groupIds = rows.Select(r => r.Id).ToList();
        var previews = groupIds.Count == 0
            ? new Dictionary<string, List<GroupMemberPreviewDto>>()
            : (await (
                from m in _db.UserGroupMembers.AsNoTracking()
                join u in _db.Users.AsNoTracking() on m.UserId equals u.Id
                where groupIds.Contains(m.GroupId) && m.Status == "Active"
                orderby u.Name
                select new { m.GroupId, u.Id, u.Name }
            ).ToListAsync(ct))
            .GroupBy(x => x.GroupId)
            .ToDictionary(
                g => g.Key,
                g => g.Take(5).Select(x => new GroupMemberPreviewDto(x.Id, x.Name)).ToList()
            );

        var items = rows.Select(r => new UserGroupDto(
            r.Id, r.GroupName, r.CompanyId, r.CompanyName, r.Role,
            r.Designation, r.State, r.City, r.Description, r.Status,
            r.MemberCount, r.CreatedAt, r.UpdatedAt,
            previews.GetValueOrDefault(r.Id) ?? new List<GroupMemberPreviewDto>()
        )).ToList();

        return (items, total);
    }

    public async Task<UserGroupDto?> GetByIdAsync(string id, CancellationToken ct)
    {
        return await _db.UserGroups.AsNoTracking()
            .Where(g => g.Id == id)
            .Select(g => new UserGroupDto(
                g.Id, g.GroupName, g.CompanyId, g.CompanyName, g.Role,
                g.Designation, g.State, g.City, g.Description, g.Status,
                g.Members.Count(m => m.Status == "Active"), g.CreatedAt, g.UpdatedAt
            ))
            .FirstOrDefaultAsync(ct);
    }

    public async Task<UserGroupDto> CreateAsync(string adminUserId, SaveUserGroupRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.GroupName))
            throw new ArgumentException("Group name is required.");

        var name = req.GroupName.Trim();
        var exists = await _db.UserGroups.AnyAsync(g => g.GroupName.ToLower() == name.ToLower(), ct);
        if (exists)
            throw new InvalidOperationException("A group with this name already exists.");

        var now = DateTime.UtcNow;
        var entity = new PgUserGroup
        {
            Id = Guid.NewGuid().ToString("N"),
            GroupName = name,
            CompanyId = req.CompanyId == 1 ? 1 : 2,
            CompanyName = req.CompanyId == 1 ? "Swati" : "Lumos",
            Role = string.Equals(req.Role, "admin", StringComparison.OrdinalIgnoreCase) ? "admin" : "employee",
            Designation = string.IsNullOrWhiteSpace(req.Designation) ? "Sales Team" : req.Designation.Trim(),
            State = req.State?.Trim() ?? string.Empty,
            City = req.City?.Trim() ?? string.Empty,
            Description = req.Description?.Trim(),
            Status = "Active",
            CreatedByUserId = adminUserId,
            CreatedAt = now,
            UpdatedAt = now
        };

        var userIds = (req.MemberUserIds ?? Array.Empty<string>())
            .Where(id => !string.IsNullOrWhiteSpace(id))
            .Distinct()
            .ToList();

        if (userIds.Count > 0)
        {
            var validIds = await _db.Users.AsNoTracking()
                .Where(u => userIds.Contains(u.Id))
                .Select(u => u.Id)
                .ToListAsync(ct);

            foreach (var uid in validIds)
            {
                entity.Members.Add(new PgUserGroupMember
                {
                    Id = Guid.NewGuid().ToString("N"),
                    GroupId = entity.Id,
                    UserId = uid,
                    AddedByUserId = adminUserId,
                    AddedAt = now,
                    Status = "Active"
                });
            }
        }

        _db.UserGroups.Add(entity);
        await _db.SaveChangesAsync(ct);

        return new UserGroupDto(
            entity.Id, entity.GroupName, entity.CompanyId, entity.CompanyName,
            entity.Role, entity.Designation, entity.State, entity.City,
            entity.Description, entity.Status, entity.Members.Count,
            entity.CreatedAt, entity.UpdatedAt
        );
    }

    public async Task<UserGroupDto> UpdateAsync(string id, SaveUserGroupRequest req, CancellationToken ct)
    {
        var entity = await _db.UserGroups.FirstOrDefaultAsync(g => g.Id == id, ct)
            ?? throw new KeyNotFoundException("User group not found.");

        if (string.IsNullOrWhiteSpace(req.GroupName))
            throw new ArgumentException("Group name is required.");

        entity.GroupName = req.GroupName.Trim();
        entity.CompanyId = req.CompanyId == 1 ? 1 : 2;
        entity.CompanyName = req.CompanyId == 1 ? "Swati" : "Lumos";
        entity.Role = string.Equals(req.Role, "admin", StringComparison.OrdinalIgnoreCase) ? "admin" : "employee";
        entity.Designation = string.IsNullOrWhiteSpace(req.Designation) ? entity.Designation : req.Designation.Trim();
        entity.State = req.State?.Trim() ?? string.Empty;
        entity.City = req.City?.Trim() ?? string.Empty;
        entity.Description = req.Description?.Trim();
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        var count = await _db.UserGroupMembers.CountAsync(m => m.GroupId == id && m.Status == "Active", ct);
        return new UserGroupDto(
            entity.Id, entity.GroupName, entity.CompanyId, entity.CompanyName,
            entity.Role, entity.Designation, entity.State, entity.City,
            entity.Description, entity.Status, count, entity.CreatedAt, entity.UpdatedAt
        );
    }

    public async Task<IReadOnlyList<UserGroupMemberDto>> GetMembersAsync(string groupId, CancellationToken ct)
    {
        return await (
            from m in _db.UserGroupMembers.AsNoTracking()
            join u in _db.Users.AsNoTracking() on m.UserId equals u.Id
            where m.GroupId == groupId && m.Status == "Active"
            orderby u.Name
            select new UserGroupMemberDto(
                m.Id, u.Id, u.Name, u.Email, u.Role, u.Department, m.Status, m.AddedAt
            )
        ).ToListAsync(ct);
    }

    public async Task AddMembersAsync(string groupId, string adminUserId, IReadOnlyList<string> userIds, CancellationToken ct)
    {
        var groupExists = await _db.UserGroups.AnyAsync(g => g.Id == groupId, ct);
        if (!groupExists) throw new KeyNotFoundException("User group not found.");

        var distinctIds = (userIds ?? Array.Empty<string>()).Where(x => !string.IsNullOrWhiteSpace(x)).Distinct().ToList();
        if (distinctIds.Count == 0) return;

        var existing = await _db.UserGroupMembers
            .Where(m => m.GroupId == groupId && distinctIds.Contains(m.UserId))
            .ToListAsync(ct);

        var existingMap = existing.ToDictionary(m => m.UserId);
        var now = DateTime.UtcNow;

        foreach (var uid in distinctIds)
        {
            if (existingMap.TryGetValue(uid, out var m))
            {
                if (m.Status != "Active")
                {
                    m.Status = "Active";
                    m.AddedAt = now;
                }
            }
            else
            {
                _db.UserGroupMembers.Add(new PgUserGroupMember
                {
                    Id = Guid.NewGuid().ToString("N"),
                    GroupId = groupId,
                    UserId = uid,
                    AddedByUserId = adminUserId,
                    AddedAt = now,
                    Status = "Active"
                });
            }
        }

        await _db.SaveChangesAsync(ct);
    }

    public async Task RemoveMemberAsync(string groupId, string userId, CancellationToken ct)
    {
        var member = await _db.UserGroupMembers
            .FirstOrDefaultAsync(m => m.GroupId == groupId && m.UserId == userId, ct)
            ?? throw new KeyNotFoundException("Group member not found.");

        member.Status = "Inactive";
        await _db.SaveChangesAsync(ct);
    }

    public async Task UpdateStatusAsync(string id, string status, CancellationToken ct)
    {
        var entity = await _db.UserGroups.FirstOrDefaultAsync(g => g.Id == id, ct)
            ?? throw new KeyNotFoundException("User group not found.");

        entity.Status = string.Equals(status, "Inactive", StringComparison.OrdinalIgnoreCase) ? "Inactive" : "Active";
        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
    }
}
