using System.Security.Claims;

namespace LumosEventCRM.API.Security;

public record CurrentUserContext(string Id, string Name, string Email, string Role, string Department, long OwnerCode = 0)
{
    public bool IsAdmin => string.Equals(Role, "admin", StringComparison.OrdinalIgnoreCase);
    public bool IsEmployee => string.Equals(Role, "employee", StringComparison.OrdinalIgnoreCase);
}

public static class ClaimsPrincipalExtensions
{
    public static CurrentUserContext? ToCurrentUser(this ClaimsPrincipal? principal)
    {
        if (principal?.Identity?.IsAuthenticated != true) return null;

        var id = principal.FindFirst("id")?.Value
                 ?? principal.FindFirst(ClaimTypes.NameIdentifier)?.Value
                 ?? string.Empty;
        if (string.IsNullOrEmpty(id)) return null;

        _ = long.TryParse(principal.FindFirst("ownerCode")?.Value, out var ownerCode);

        return new CurrentUserContext(
            id,
            principal.FindFirst("name")?.Value ?? "Staff User",
            principal.FindFirst("email")?.Value ?? principal.FindFirst(ClaimTypes.Email)?.Value ?? string.Empty,
            principal.FindFirst("role")?.Value ?? principal.FindFirst(ClaimTypes.Role)?.Value ?? "employee",
            principal.FindFirst("department")?.Value ?? "General",
            ownerCode
        );
    }
}
