using LumosEventCRM.Domain.Graphs;
using LumosEventCRM.Domain.Reports;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<PgUser> Users => Set<PgUser>();
    public DbSet<PgSession> Sessions => Set<PgSession>();
    public DbSet<PgQRCode> QRCodes => Set<PgQRCode>();
    public DbSet<PgGuest> Guests => Set<PgGuest>();
    public DbSet<PgGuestActivity> GuestActivities => Set<PgGuestActivity>();
    public DbSet<PgGuestAuditLog> GuestAuditLogs => Set<PgGuestAuditLog>();
    public DbSet<PgAppointment> Appointments => Set<PgAppointment>();
    public DbSet<PgAppointmentActivity> AppointmentActivities => Set<PgAppointmentActivity>();
    public DbSet<PgAppointmentAuditLog> AppointmentAuditLogs => Set<PgAppointmentAuditLog>();
    public DbSet<PgLeadAccount> Leads => Set<PgLeadAccount>();
    public DbSet<PgDeal> Deals => Set<PgDeal>();
    public DbSet<PgCrmActivity> CrmActivities => Set<PgCrmActivity>();
    public DbSet<PgCrmQuotation> CrmQuotations => Set<PgCrmQuotation>();
    public DbSet<PgQuotationNumberCounter> QuotationNumberCounters => Set<PgQuotationNumberCounter>();
    public DbSet<PgQuotationRevision> QuotationRevisions => Set<PgQuotationRevision>();
    public DbSet<PgQuotationRevisionAmount> QuotationRevisionAmounts => Set<PgQuotationRevisionAmount>();
    public DbSet<PgQuotationLineItem> QuotationLineItems => Set<PgQuotationLineItem>();
    public DbSet<PgQuotationAttachment> QuotationAttachments => Set<PgQuotationAttachment>();
    public DbSet<PgRevisionApproval> RevisionApprovals => Set<PgRevisionApproval>();
    public DbSet<PgQuotationOwnershipHistory> QuotationOwnershipHistories => Set<PgQuotationOwnershipHistory>();
    public DbSet<PgCrmReminder> CrmReminders => Set<PgCrmReminder>();
    public DbSet<PgRemark> Remarks => Set<PgRemark>();
    public DbSet<PgRemarkReminder> RemarkReminders => Set<PgRemarkReminder>();
    public DbSet<PgAccountOwnershipHistory> AccountOwnershipHistories => Set<PgAccountOwnershipHistory>();
    public DbSet<PgDealOwnershipHistory> DealOwnershipHistories => Set<PgDealOwnershipHistory>();
    public DbSet<PgDealStatusHistory> DealStatusHistories => Set<PgDealStatusHistory>();
    public DbSet<PgAccountStatusHistory> AccountStatusHistories => Set<PgAccountStatusHistory>();
    public DbSet<PgUserTableView> UserTableViews => Set<PgUserTableView>();
    public DbSet<PgNavigationView> NavigationViews => Set<PgNavigationView>();
    public DbSet<PgNavigationViewRole> NavigationViewRoles => Set<PgNavigationViewRole>();
    public DbSet<PgUserGroup> UserGroups => Set<PgUserGroup>();
    public DbSet<PgUserGroupMember> UserGroupMembers => Set<PgUserGroupMember>();
    public DbSet<PgCustomReport> CustomReports => Set<PgCustomReport>();
    public DbSet<PgCustomReportShare> CustomReportShares => Set<PgCustomReportShare>();
    public DbSet<PgCustomReportRun> CustomReportRuns => Set<PgCustomReportRun>();
    public DbSet<PgCustomReportAudit> CustomReportAudits => Set<PgCustomReportAudit>();
    public DbSet<PgCrmGraph> CrmGraphs => Set<PgCrmGraph>();
    public DbSet<PgCrmGraphPermission> CrmGraphPermissions => Set<PgCrmGraphPermission>();
    public DbSet<PgCrmGraphDashboard> CrmGraphDashboards => Set<PgCrmGraphDashboard>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<PgCustomReport>(entity =>
        {
            entity.HasIndex(e => new { e.IsActive, e.ModuleType });
            entity.HasIndex(e => e.CreatedBy);
            entity.HasIndex(e => e.VisibilityType);
        });

        modelBuilder.Entity<PgCustomReportShare>(entity =>
        {
            entity.HasIndex(e => new { e.ReportId, e.ShareType, e.SharedWithId }).IsUnique();
            entity.HasIndex(e => new { e.ShareType, e.SharedWithId });
            entity.HasOne(e => e.Report)
                .WithMany(r => r.Shares)
                .HasForeignKey(e => e.ReportId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PgCustomReportRun>(entity =>
        {
            entity.HasIndex(e => new { e.ReportId, e.ExecutedAt });
        });

        modelBuilder.Entity<PgCustomReportAudit>(entity =>
        {
            entity.HasIndex(e => new { e.ReportId, e.CreatedAt });
        });

        modelBuilder.Entity<PgCrmGraph>(entity =>
        {
            entity.HasIndex(e => new { e.IsActive, e.DataSource });
            entity.HasIndex(e => e.CreatedByUserId);
            entity.HasIndex(e => e.VisibilityType);
        });

        modelBuilder.Entity<PgCrmGraphPermission>(entity =>
        {
            entity.HasIndex(e => new { e.GraphId, e.UserId }).IsUnique();
            entity.HasOne(e => e.Graph)
                .WithMany(g => g.Permissions)
                .HasForeignKey(e => e.GraphId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PgCrmGraphDashboard>(entity =>
        {
            entity.HasIndex(e => new { e.UserId, e.GraphId }).IsUnique();
        });
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        // Concurrency-safe PostgreSQL sequences for business identifiers
        modelBuilder.HasSequence<long>("seq_leads_account_no").StartsAt(1002).IncrementsBy(1);
        modelBuilder.HasSequence<long>("seq_appointments_sr_no").StartsAt(1011).IncrementsBy(1);
        modelBuilder.HasSequence<long>("seq_deals_number").StartsAt(1002).IncrementsBy(1);
        modelBuilder.HasSequence<long>("seq_quotations_number").StartsAt(1).IncrementsBy(1);
    }
}
