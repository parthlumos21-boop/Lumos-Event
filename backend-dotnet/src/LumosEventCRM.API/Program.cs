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
using LumosEventCRM.Infrastructure.Services.Crm;
using LumosEventCRM.Infrastructure.Services.Quotations;
using LumosEventCRM.Infrastructure.Services.TableViews;
using LumosEventCRM.Infrastructure.Services.Remarks;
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
builder.Services.AddScoped<IQuotationAttachmentService, QuotationAttachmentService>();
builder.Services.AddScoped<IRemarkService, RemarkService>();
builder.Services.AddScoped<IRemarkReminderService, RemarkReminderService>();
builder.Services.AddScoped<IAccountReassignmentService, AccountReassignmentService>();
builder.Services.AddScoped<IDealReassignmentService, DealReassignmentService>();
builder.Services.AddScoped<IAccountStatusService, AccountStatusService>();
builder.Services.AddScoped<IDealStatusService, DealStatusService>();
builder.Services.AddScoped<ITableViewService, TableViewService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Navigation.INavigationViewService, LumosEventCRM.Infrastructure.Services.Navigation.NavigationViewService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Dashboard.ICrmDashboardService, LumosEventCRM.Infrastructure.Services.Dashboard.CrmDashboardService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Team.IUserGroupService, LumosEventCRM.Infrastructure.Services.Team.UserGroupService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Team.ITeamViewService, LumosEventCRM.Infrastructure.Services.Team.TeamViewService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Calendar.ICalendarService, LumosEventCRM.Infrastructure.Services.Calendar.CalendarService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.CommunicationActivities.ICommunicationActivityService, LumosEventCRM.Infrastructure.Services.CommunicationActivities.CommunicationActivityService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Reports.QueryProviders.IReportQueryProvider, LumosEventCRM.Infrastructure.Services.Reports.QueryProviders.AccountsReportQueryProvider>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Reports.QueryProviders.IReportQueryProvider, LumosEventCRM.Infrastructure.Services.Reports.QueryProviders.DealsReportQueryProvider>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Reports.QueryProviders.IReportQueryProvider, LumosEventCRM.Infrastructure.Services.Reports.QueryProviders.QuotationsReportQueryProvider>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Reports.IAllModulesReportService, LumosEventCRM.Infrastructure.Services.Reports.AllModulesReportService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Reports.ICustomReportService, LumosEventCRM.Infrastructure.Services.Reports.CustomReportService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Reports.ICustomReportChartService, LumosEventCRM.Infrastructure.Services.Reports.CustomReportChartService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Graphs.IGraphQueryService, LumosEventCRM.Infrastructure.Services.Graphs.GraphQueryService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Graphs.IGraphService, LumosEventCRM.Infrastructure.Services.Graphs.GraphService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Graphs.IGraphDashboardService, LumosEventCRM.Infrastructure.Services.Graphs.GraphDashboardService>();
builder.Services.AddScoped<LumosEventCRM.Infrastructure.Services.Reports.IReportExportService, LumosEventCRM.Infrastructure.Services.Reports.ReportExportService>();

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
        await EnsureCrmSchemaExtensionsAsync(pgCtx);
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

static async Task EnsureCrmSchemaExtensionsAsync(AppDbContext db)
{
    const string sql = """
        CREATE EXTENSION IF NOT EXISTS pg_trgm;

        ALTER TABLE leads
            ADD COLUMN IF NOT EXISTS owner_code BIGINT,
            ADD COLUMN IF NOT EXISTS reassigned_at TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS reason_for_lost VARCHAR(128),
            ADD COLUMN IF NOT EXISTS lost_date TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS won_date TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS status_date TIMESTAMPTZ;

        ALTER TABLE deals
            ADD COLUMN IF NOT EXISTS owner_code BIGINT,
            ADD COLUMN IF NOT EXISTS reassigned_at TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
            ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS deleted_by VARCHAR(64),
            ADD COLUMN IF NOT EXISTS reason_for_lost VARCHAR(128),
            ADD COLUMN IF NOT EXISTS lost_date TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS won_date TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS status_date TIMESTAMPTZ;

        CREATE TABLE IF NOT EXISTS account_ownership_history (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            account_id VARCHAR(64) NOT NULL,
            from_owner_user_id VARCHAR(64),
            from_owner_code BIGINT,
            to_owner_user_id VARCHAR(64),
            to_owner_code BIGINT,
            reassigned_by VARCHAR(64),
            reason TEXT,
            reassigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS deal_ownership_history (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            deal_id VARCHAR(64) NOT NULL,
            from_owner_user_id VARCHAR(64),
            from_owner_code BIGINT,
            to_owner_user_id VARCHAR(64),
            to_owner_code BIGINT,
            description TEXT,
            internal_comments TEXT,
            reassigned_by VARCHAR(64),
            reassigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS deal_status_history (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            deal_id VARCHAR(64) NOT NULL,
            old_status VARCHAR(64),
            new_status VARCHAR(64) NOT NULL,
            remarks TEXT,
            reason_for_lost VARCHAR(128),
            po_value DOUBLE PRECISION,
            changed_by VARCHAR(64),
            changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        ALTER TABLE deal_status_history
            ADD COLUMN IF NOT EXISTS reason_for_lost VARCHAR(128),
            ADD COLUMN IF NOT EXISTS po_value DOUBLE PRECISION;

        CREATE TABLE IF NOT EXISTS account_status_history (
            id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            account_id VARCHAR(64) NOT NULL,
            old_status VARCHAR(64),
            new_status VARCHAR(64) NOT NULL,
            status_note TEXT,
            reason_for_lost VARCHAR(128),
            po_value DOUBLE PRECISION,
            changed_by VARCHAR(64),
            changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_leads_owner_code_status ON leads (owner_code, status);
        CREATE INDEX IF NOT EXISTS idx_deals_owner_code_status ON deals (owner_code, status);
        CREATE INDEX IF NOT EXISTS idx_deals_deleted_created ON deals (is_deleted, created_at);
        CREATE INDEX IF NOT EXISTS idx_acc_own_hist_account ON account_ownership_history (account_id, reassigned_at);
        CREATE INDEX IF NOT EXISTS idx_deal_own_hist_deal ON deal_ownership_history (deal_id, reassigned_at);
        CREATE INDEX IF NOT EXISTS idx_deal_status_hist_deal ON deal_status_history (deal_id, changed_at);
        CREATE INDEX IF NOT EXISTS idx_acc_status_hist_account ON account_status_history (account_id, changed_at);

        CREATE TABLE IF NOT EXISTS quotation_attachments (
            id VARCHAR(64) PRIMARY KEY,
            quotation_id VARCHAR(64) NOT NULL,
            revision_id VARCHAR(64),
            file_name VARCHAR(255) NOT NULL,
            content_type VARCHAR(128) NOT NULL,
            file_size BIGINT NOT NULL DEFAULT 0,
            storage_path VARCHAR(512) NOT NULL,
            uploaded_by VARCHAR(64),
            uploaded_by_name VARCHAR(128),
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_quotation_attachments_qid_rid ON quotation_attachments (quotation_id, revision_id);
        """;

    await db.Database.ExecuteSqlRawAsync(sql);
}
