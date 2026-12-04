using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using LumosEventCRM.Application.Configuration;
using LumosEventCRM.Domain.Entities;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace LumosEventCRM.Infrastructure.Security;

public interface IJwtTokenService
{
    (string AccessToken, string RefreshToken) GenerateTokens(UserEntity user);
    string? ValidateRefreshTokenAndGetUserId(string refreshToken);
}

public class JwtTokenService : IJwtTokenService
{
    private readonly JwtSettings _settings;

    public JwtTokenService(IOptions<JwtSettings> options)
    {
        _settings = options.Value;
    }

    public (string AccessToken, string RefreshToken) GenerateTokens(UserEntity user)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.Secret));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new("id", user.Id),
            new("name", user.Name),
            new("email", user.Email),
            new("role", user.Role),
            new(ClaimTypes.Role, user.Role),
            new("department", user.Department),
            new("ownerCode", user.OwnerCode.ToString())
        };

        var accessTokenDescriptor = new JwtSecurityToken(
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(_settings.AccessTokenMinutes),
            signingCredentials: creds
        );

        var refreshKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.RefreshSecret));
        var refreshCreds = new SigningCredentials(refreshKey, SecurityAlgorithms.HmacSha256);
        var refreshTokenDescriptor = new JwtSecurityToken(
            claims: new[] { new Claim("id", user.Id) },
            expires: DateTime.UtcNow.AddDays(_settings.RefreshTokenDays),
            signingCredentials: refreshCreds
        );

        var handler = new JwtSecurityTokenHandler();
        return (handler.WriteToken(accessTokenDescriptor), handler.WriteToken(refreshTokenDescriptor));
    }

    public string? ValidateRefreshTokenAndGetUserId(string refreshToken)
    {
        try
        {
            var handler = new JwtSecurityTokenHandler();
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.RefreshSecret));
            var principal = handler.ValidateToken(refreshToken, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = key,
                ValidateIssuer = false,
                ValidateAudience = false,
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            }, out _);

            return principal.FindFirst("id")?.Value;
        }
        catch
        {
            return null;
        }
    }
}
