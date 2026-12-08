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

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

        // Concurrency-safe PostgreSQL sequences for business identifiers
        modelBuilder.HasSequence<long>("seq_leads_account_no").StartsAt(1002).IncrementsBy(1);
        modelBuilder.HasSequence<long>("seq_appointments_sr_no").StartsAt(1011).IncrementsBy(1);
        modelBuilder.HasSequence<long>("seq_deals_number").StartsAt(1002).IncrementsBy(1);
        modelBuilder.HasSequence<long>("seq_quotations_number").StartsAt(1).IncrementsBy(1);
    }
}
