using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Configurations;

public class PgAccountOwnershipHistoryConfiguration : IEntityTypeConfiguration<PgAccountOwnershipHistory>
{
    public void Configure(EntityTypeBuilder<PgAccountOwnershipHistory> b)
    {
        b.ToTable("account_ownership_history");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").UseIdentityAlwaysColumn();
        b.Property(x => x.AccountId).HasColumnName("account_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.FromOwnerUserId).HasColumnName("from_owner_user_id").HasMaxLength(64);
        b.Property(x => x.FromOwnerCode).HasColumnName("from_owner_code");
        b.Property(x => x.ToOwnerUserId).HasColumnName("to_owner_user_id").HasMaxLength(64);
        b.Property(x => x.ToOwnerCode).HasColumnName("to_owner_code");
        b.Property(x => x.ReassignedBy).HasColumnName("reassigned_by").HasMaxLength(64);
        b.Property(x => x.Reason).HasColumnName("reason");
        b.Property(x => x.ReassignedAt).HasColumnName("reassigned_at");

        b.HasIndex(x => new { x.AccountId, x.ReassignedAt }).HasDatabaseName("idx_acc_own_hist_account");
    }
}

public class PgDealOwnershipHistoryConfiguration : IEntityTypeConfiguration<PgDealOwnershipHistory>
{
    public void Configure(EntityTypeBuilder<PgDealOwnershipHistory> b)
    {
        b.ToTable("deal_ownership_history");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").UseIdentityAlwaysColumn();
        b.Property(x => x.DealId).HasColumnName("deal_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.FromOwnerUserId).HasColumnName("from_owner_user_id").HasMaxLength(64);
        b.Property(x => x.FromOwnerCode).HasColumnName("from_owner_code");
        b.Property(x => x.ToOwnerUserId).HasColumnName("to_owner_user_id").HasMaxLength(64);
        b.Property(x => x.ToOwnerCode).HasColumnName("to_owner_code");
        b.Property(x => x.Description).HasColumnName("description");
        b.Property(x => x.InternalComments).HasColumnName("internal_comments");
        b.Property(x => x.ReassignedBy).HasColumnName("reassigned_by").HasMaxLength(64);
        b.Property(x => x.ReassignedAt).HasColumnName("reassigned_at");

        b.HasIndex(x => new { x.DealId, x.ReassignedAt }).HasDatabaseName("idx_deal_own_hist_deal");
    }
}

public class PgDealStatusHistoryConfiguration : IEntityTypeConfiguration<PgDealStatusHistory>
{
    public void Configure(EntityTypeBuilder<PgDealStatusHistory> b)
    {
        b.ToTable("deal_status_history");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").UseIdentityAlwaysColumn();
        b.Property(x => x.DealId).HasColumnName("deal_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.OldStatus).HasColumnName("old_status").HasMaxLength(64);
        b.Property(x => x.NewStatus).HasColumnName("new_status").HasMaxLength(64).IsRequired();
        b.Property(x => x.Remarks).HasColumnName("remarks");
        b.Property(x => x.ReasonForLost).HasColumnName("reason_for_lost").HasMaxLength(128);
        b.Property(x => x.PoValue).HasColumnName("po_value");
        b.Property(x => x.ChangedBy).HasColumnName("changed_by").HasMaxLength(64);
        b.Property(x => x.ChangedAt).HasColumnName("changed_at");

        b.HasIndex(x => new { x.DealId, x.ChangedAt }).HasDatabaseName("idx_deal_status_hist_deal");
    }
}

public class PgAccountStatusHistoryConfiguration : IEntityTypeConfiguration<PgAccountStatusHistory>
{
    public void Configure(EntityTypeBuilder<PgAccountStatusHistory> b)
    {
        b.ToTable("account_status_history");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").UseIdentityAlwaysColumn();
        b.Property(x => x.AccountId).HasColumnName("account_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.OldStatus).HasColumnName("old_status").HasMaxLength(64);
        b.Property(x => x.NewStatus).HasColumnName("new_status").HasMaxLength(64).IsRequired();
        b.Property(x => x.StatusNote).HasColumnName("status_note");
        b.Property(x => x.ReasonForLost).HasColumnName("reason_for_lost").HasMaxLength(128);
        b.Property(x => x.PoValue).HasColumnName("po_value");
        b.Property(x => x.ChangedBy).HasColumnName("changed_by").HasMaxLength(64);
        b.Property(x => x.ChangedAt).HasColumnName("changed_at");

        b.HasIndex(x => new { x.AccountId, x.ChangedAt }).HasDatabaseName("idx_acc_status_hist_account");
    }
}
