using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.API.Controllers;

public record CreateEmployeeRequest(string? Name, string? Role, string? Department, string? Email, string? Password);
public record UpdateEmployeeRequest(string? Name, string? Role, string? Department, string? Email, string? Password);
public record BatchDeleteUsersRequest(List<string>? Ids);

[ApiController]
[Route("api/users")]
[Authorize(Roles = "admin")]
public class UsersController : ControllerBase
{
    private static readonly HashSet<string> AllowedRoles = new(StringComparer.OrdinalIgnoreCase)
    {
        "admin", "employee", "user"
    };

    private readonly AppDbContext _db;

    public UsersController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllEmployees(CancellationToken ct)
    {
        var employees = await _db.Users.AsNoTracking()
            .OrderByDescending(u => u.CreatedAt)
            .ToListAsync(ct);

        var mapped = employees.Select(e => new
        {
            _id = e.Id,
            ownerCode = e.OwnerCode,
            name = e.Name,
            role = e.Role,
            department = e.Department,
            email = e.Email,
            password = !string.IsNullOrEmpty(e.PlainPassword) ? e.PlainPassword : "••••••••",
            createdAt = e.CreatedAt,
            updatedAt = e.UpdatedAt
        }).ToList();

        return Ok(new { employees = mapped, total = mapped.Count });
    }

    [HttpGet("departments")]
    public async Task<IActionResult> GetDepartments(CancellationToken ct)
    {
        var allDepts = await _db.Users.AsNoTracking()
            .Where(u => !string.IsNullOrEmpty(u.Department))
            .Select(u => u.Department)
            .ToListAsync(ct);

        var departments = allDepts
            .GroupBy(d => d)
            .OrderBy(g => g.Key)
            .Select(g => new { id = g.Key, name = g.Key, count = g.Count() })
            .ToList();

        return Ok(new { success = true, departments });
    }

    [HttpPost]
    public async Task<IActionResult> CreateEmployee([FromBody] CreateEmployeeRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.Name) || string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
            return BadRequest(new { message = "Name, email, and password are required fields." });

        var cleanEmail = req.Email.Trim().ToLowerInvariant();
        var cleanRole = string.IsNullOrWhiteSpace(req.Role) ? "employee" : req.Role.Trim().ToLowerInvariant();
        var cleanDept = string.IsNullOrWhiteSpace(req.Department) ? "General" : req.Department.Trim();

        if (!AllowedRoles.Contains(cleanRole))
            return BadRequest(new { message = $"Role '{cleanRole}' is invalid. Allowed roles are: admin, employee, user." });

        var exists = await _db.Users.AsNoTracking().AnyAsync(u => u.Email == cleanEmail, ct);
        if (exists)
            return Conflict(new { message = $"A user or employee with email '{cleanEmail}' already exists." });

        var hashed = BCrypt.Net.BCrypt.HashPassword(req.Password, workFactor: 10);
        var now = DateTime.UtcNow;
        var nextOwnerCode = await _db.Database
            .SqlQueryRaw<long>("SELECT nextval('seq_users_owner_code') AS \"Value\"")
            .FirstAsync(ct);

        var entity = new PgUser
        {
            Id = ObjectId.GenerateNewId().ToString(),
            OwnerCode = nextOwnerCode,
            Name = req.Name.Trim(),
            Role = cleanRole,
            Department = cleanDept,
            Email = cleanEmail,
            Password = hashed,
            PlainPassword = req.Password.Trim(),
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Users.Add(entity);
        await _db.SaveChangesAsync(ct);

        return StatusCode(201, new
        {
            message = $"{entity.Role.ToUpperInvariant()} record created successfully",
            employee = new
            {
                id = entity.Id,
                ownerCode = entity.OwnerCode,
                name = entity.Name,
                role = entity.Role,
                department = entity.Department,
                email = entity.Email,
                createdAt = entity.CreatedAt
            }
        });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateEmployee(string id, [FromBody] UpdateEmployeeRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(id))
            return BadRequest(new { success = false, message = "Invalid user ID format" });

        var entity = await _db.Users.FirstOrDefaultAsync(u => u.Id == id, ct);
        if (entity is null)
            return NotFound(new { success = false, message = "Employee not found" });

        if (!string.IsNullOrWhiteSpace(req.Name))
            entity.Name = req.Name.Trim();

        if (!string.IsNullOrWhiteSpace(req.Role))
        {
            var r = req.Role.Trim().ToLowerInvariant();
            if (!AllowedRoles.Contains(r))
                return BadRequest(new { success = false, message = "Invalid role" });
            entity.Role = r;
        }

        if (!string.IsNullOrWhiteSpace(req.Department))
            entity.Department = req.Department.Trim();

        if (!string.IsNullOrWhiteSpace(req.Email))
            entity.Email = req.Email.Trim().ToLowerInvariant();

        if (!string.IsNullOrWhiteSpace(req.Password))
        {
            entity.Password = BCrypt.Net.BCrypt.HashPassword(req.Password, 10);
            entity.PlainPassword = req.Password.Trim();
        }

        entity.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        return Ok(new
        {
            success = true,
            message = "Employee updated successfully",
            employee = new
            {
                _id = entity.Id,
                name = entity.Name,
                role = entity.Role,
                department = entity.Department,
                email = entity.Email,
                updatedAt = entity.UpdatedAt
            }
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteEmployee(string id, CancellationToken ct)
    {
        var deleted = await _db.Users.Where(u => u.Id == id).ExecuteDeleteAsync(ct);
        if (deleted == 0)
            return NotFound(new { success = false, message = "Employee not found" });

        return Ok(new { success = true, message = "Employee deleted successfully" });
    }

    [HttpDelete("batch")]
    public async Task<IActionResult> DeleteBatch([FromBody] BatchDeleteUsersRequest req, CancellationToken ct)
    {
        var ids = (req.Ids ?? new List<string>()).Where(x => !string.IsNullOrWhiteSpace(x)).ToList();
        if (ids.Count == 0)
            return BadRequest(new { success = false, message = "No valid IDs provided" });

        var deleted = await _db.Users.Where(u => ids.Contains(u.Id)).ExecuteDeleteAsync(ct);
        return Ok(new { success = true, deletedCount = deleted });
    }
}
