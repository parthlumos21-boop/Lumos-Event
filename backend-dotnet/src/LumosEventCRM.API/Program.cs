using System.Text;
using System.Text.Json.Serialization;
using LumosEventCRM.API.Middleware;
using LumosEventCRM.API.Serialization;
using LumosEventCRM.Application.Configuration;
using LumosEventCRM.Infrastructure.Jobs;
using LumosEventCRM.Infrastructure.Persistence;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Security;
using LumosEventCRM.Infrastructure.Services;
using LumosEventCRM.Infrastructure.Services.Quotations;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// In Development, load local env vars from ../backend/.env if not already set in process environment
if (builder.Environment.IsDevelopment())
{
    var devEnvCandidates = new[]
    {
        Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, "../../../backend/.env")),
        Path.GetFullPath(Path.Combine(Directory.GetCurrentDirectory(), "backend/.env"))
    };
    var envFile = devEnvCandidates.FirstOrDefault(File.Exists);
    if (envFile is not null)
    {
        foreach (var rawLine in File.ReadAllLines(envFile))
        {
            var line = rawLine.Trim();
            if (string.IsNullOrEmpty(line) || line.StartsWith('#')) continue;
            var idx = line.IndexOf('=');
            if (idx <= 0) continue;
            var key = line[..idx].Trim();
            var val = line[(idx + 1)..].Trim().Trim('"').Trim('\'');
            if (string.IsNullOrEmpty(Environment.GetEnvironmentVariable(key)))
            {
                Environment.SetEnvironmentVariable(key, val);
            }
        }
    }
}

// Configure MongoSettings (supports MONGO_URI env var override)
builder.Services.Configure<MongoSettings>(options =>
{
    builder.Configuration.GetSection(MongoSettings.SectionName).Bind(options);
    var envMongo = Environment.GetEnvironmentVariable("MONGO_URI");
    if (!string.IsNullOrWhiteSpace(envMongo))
    {
        options.ConnectionString = envMongo;
    }
});

// Configure JwtSettings (supports JWT_SECRET, JWT_REFRESH_SECRET, and REFRESH_SECRET env var overrides)
static string? FirstNonEmpty(params string?[] values)
    => values.FirstOrDefault(v => !string.IsNullOrWhiteSpace(v));

var jwtSection = builder.Configuration.GetSection(JwtSettings.SectionName);
var jwtSecret = FirstNonEmpty(
    Environment.GetEnvironmentVariable("JWT_SECRET"),
    jwtSection["Secret"],
    builder.Environment.IsDevelopment() ? "lumos_dev_only_fallback_secret_key_change_in_prod" : null);
var jwtRefreshSecret = FirstNonEmpty(
    Environment.GetEnvironmentVariable("JWT_REFRESH_SECRET"),
    Environment.GetEnvironmentVariable("REFRESH_SECRET"),
    jwtSection["RefreshSecret"],
    jwtSecret);

if (string.IsNullOrWhiteSpace(jwtSecret))
{
    throw new InvalidOperationException("JWT_SECRET or Jwt:Secret must be configured in production.");
}

builder.Services.Configure<JwtSettings>(options =>
{
    jwtSection.Bind(options);
    options.Secret = jwtSecret;
    options.RefreshSecret = jwtRefreshSecret ?? jwtSecret;
});

// PostgreSQL EF Core DbContext (lumos_erp)
var pgConn = FirstNonEmpty(
    Environment.GetEnvironmentVariable("ConnectionStrings__PostgreSQL"),
    builder.Configuration.GetConnectionString("PostgreSQL"),
    builder.Environment.IsDevelopment() ? "Host=localhost;Port=5432;Database=lumos_erp;Username=root;Password=root" : null);

if (string.IsNullOrWhiteSpace(pgConn))
{
    throw new InvalidOperationException("ConnectionStrings:PostgreSQL must be configured.");
}

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(pgConn));

// Infrastructure Services & Persistence
builder.Services.AddSingleton<IMongoDbContext, MongoDbContext>();
builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();
builder.Services.AddSingleton<IQrCodeGeneratorService, QrCodeGeneratorService>();
builder.Services.AddSingleton<IGuestExportService, GuestExportService>();
builder.Services.AddSingleton<ICrmQuotationPdfService, CrmQuotationPdfService>();

// Quotation Engine Services
builder.Services.AddSingleton<IFinancialYearService, FinancialYearService>();
builder.Services.AddSingleton<IQuotationRevisionNumberService, QuotationRevisionNumberService>();
builder.Services.AddSingleton<IQuotationCalculationService, QuotationCalculationService>();
builder.Services.AddScoped<IQuotationOwnerCodeService, QuotationOwnerCodeService>();
builder.Services.AddScoped<IQuotationNumberService, QuotationNumberService>();
builder.Services.AddScoped<IQuotationRevisionAmountService, QuotationRevisionAmountService>();
builder.Services.AddScoped<IQuotationContextService, QuotationContextService>();
builder.Services.AddScoped<IQuotationSyncService, QuotationSyncService>();
builder.Services.AddScoped<IQuotationService, QuotationService>();
builder.Services.AddScoped<IAccountQuotationQueryService, AccountQuotationQueryService>();
builder.Services.AddScoped<IDealQuotationQueryService, DealQuotationQueryService>();
builder.Services.AddScoped<IAccountRevisionService, AccountRevisionService>();
builder.Services.AddScoped<IDealRevisionService, DealRevisionService>();

// Background Reminder Worker (1-minute interval)
builder.Services.AddHostedService<AppointmentReminderBackgroundService>();

// Authentication (JWT Bearer matching Express token format)
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
            ClockSkew = TimeSpan.FromMinutes(1),
            RoleClaimType = "role",
            NameClaimType = "name"
        };
    });

builder.Services.AddAuthorization();

// CORS (permissive for Vite frontend on :6001 / :5173)
builder.Services.AddCors(options =>
{
    options.AddPolicy("LumosCors", policy =>
    {
        policy.AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddControllers()
    .AddJsonOptions(opts =>
    {
        opts.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
        opts.JsonSerializerOptions.Converters.Add(new BsonValueJsonConverter());
        opts.JsonSerializerOptions.Converters.Add(new BsonDocumentJsonConverter());
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Verify PostgreSQL connectivity at startup
try
{
    using var scope = app.Services.CreateScope();
    var pgCtx = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    if (await pgCtx.Database.CanConnectAsync())
    {
        app.Logger.LogInformation("PostgreSQL connected successfully to database '{DatabaseName}'.", pgCtx.Database.GetDbConnection().Database);
    }
    else
    {
        app.Logger.LogError("PostgreSQL CanConnectAsync returned false.");
    }
}
catch (Exception ex)
{
    app.Logger.LogError(ex, "Failed to connect to PostgreSQL at startup.");
}

app.UseMiddleware<GlobalExceptionMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("LumosCors");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
