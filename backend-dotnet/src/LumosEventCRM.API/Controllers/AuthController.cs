using LumosEventCRM.API.Security;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using LumosEventCRM.Infrastructure.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.API.Controllers;

public record LoginRequest(string? Email, string? Password);
public record RefreshRequest(string? RefreshToken);
public record LogoutRequest(string? RefreshToken);

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IJwtTokenService _jwt;

    public AuthController(AppDbContext db, IJwtTokenService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.Email) || string.IsNullOrWhiteSpace(req.Password))
            return BadRequest(new { message = "Email and password are required" });

        var cleanEmail = req.Email.Trim().ToLowerInvariant();
        var pgUser = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == cleanEmail, ct);
        if (pgUser is null)
            return Unauthorized(new { message = "Invalid email or password" });

        var isMatch = false;
        if (!string.IsNullOrEmpty(pgUser.PlainPassword) && pgUser.PlainPassword == req.Password)
        {
            isMatch = true;
        }
        else if (!string.IsNullOrEmpty(pgUser.Password))
        {
            try { isMatch = BCrypt.Net.BCrypt.Verify(req.Password, pgUser.Password); }
            catch { isMatch = false; }
        }

        if (!isMatch)
            return Unauthorized(new { message = "Invalid email or password" });

        var tokenUser = new UserEntity
        {
            Id = pgUser.Id,
            Name = pgUser.Name,
            Email = pgUser.Email,
            Role = pgUser.Role,
            Department = pgUser.Department,
            OwnerCode = pgUser.OwnerCode
        };
        var (accessToken, refreshToken) = _jwt.GenerateTokens(tokenUser);

        var now = DateTime.UtcNow;
        _db.Sessions.Add(new PgSession
        {
            Id = ObjectId.GenerateNewId().ToString(),
            UserId = pgUser.Id,
            RefreshToken = refreshToken,
            UserAgent = Request.Headers.UserAgent.ToString() is { Length: > 0 } ua ? ua : "Unknown",
            IsValid = true,
            CreatedAt = now,
            UpdatedAt = now
        });
        await _db.SaveChangesAsync(ct);

        return Ok(new
        {
            message = "Login successful",
            user = new
            {
                id = pgUser.Id,
                name = pgUser.Name,
                email = pgUser.Email,
                role = pgUser.Role,
                department = pgUser.Department,
                ownerCode = pgUser.OwnerCode
            },
            accessToken,
            refreshToken
        });
    }

    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<IActionResult> Refresh([FromBody] RefreshRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.RefreshToken))
            return BadRequest(new { message = "Refresh token is required" });

        var session = await _db.Sessions.AsNoTracking()
            .FirstOrDefaultAsync(s => s.RefreshToken == req.RefreshToken && s.IsValid, ct);

        if (session is null)
            return StatusCode(403, new { message = "Invalid or revoked refresh token" });

        var userId = _jwt.ValidateRefreshTokenAndGetUserId(req.RefreshToken);
        if (string.IsNullOrEmpty(userId))
            return StatusCode(403, new { message = "Invalid refresh token" });

        var pgUser = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId, ct);
        if (pgUser is null)
            return NotFound(new { message = "User not found" });

        var (accessToken, _) = _jwt.GenerateTokens(new UserEntity
        {
            Id = pgUser.Id,
            Name = pgUser.Name,
            Email = pgUser.Email,
            Role = pgUser.Role,
            Department = pgUser.Department,
            OwnerCode = pgUser.OwnerCode
        });
        return Ok(new { accessToken });
    }

    [HttpPost("logout")]
    [AllowAnonymous]
    public async Task<IActionResult> Logout([FromBody] LogoutRequest req, CancellationToken ct)
    {
        if (!string.IsNullOrWhiteSpace(req.RefreshToken))
        {
            await _db.Sessions.Where(s => s.RefreshToken == req.RefreshToken).ExecuteDeleteAsync(ct);
        }
        return Ok(new { message = "Logged out successfully" });
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me(CancellationToken ct)
    {
        var current = User.ToCurrentUser();
        if (current is null)
            return Unauthorized(new { message = "User session expired or user not found. Please log in again." });

        PgUser? user = null;
        if (!string.IsNullOrWhiteSpace(current.Id))
        {
            user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == current.Id, ct);
        }
        if (user is null && !string.IsNullOrWhiteSpace(current.Email))
        {
            var cleanEmail = current.Email.Trim().ToLowerInvariant();
            user = await _db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == cleanEmail, ct);
        }

        if (user is null)
            return Unauthorized(new { message = "User session expired or user not found. Please log in again." });

        return Ok(new
        {
            user = new
            {
                _id = user.Id,
                name = user.Name,
                email = user.Email,
                role = user.Role,
                department = user.Department,
                ownerCode = user.OwnerCode,
                createdAt = user.CreatedAt,
                updatedAt = user.UpdatedAt
            }
        });
    }
}
