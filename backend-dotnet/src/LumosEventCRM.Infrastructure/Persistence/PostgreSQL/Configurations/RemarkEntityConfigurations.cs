using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Configurations;

public class PgRemarkConfiguration : IEntityTypeConfiguration<PgRemark>
{
    public void Configure(EntityTypeBuilder<PgRemark> b)
    {
        b.ToTable("remarks");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.AccountId).HasColumnName("account_id").HasMaxLength(64);
        b.Property(x => x.DealId).HasColumnName("deal_id").HasMaxLength(64);
        b.Property(x => x.RelatedEntityId).HasColumnName("related_entity_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.RelatedEntityType).HasColumnName("related_entity_type").HasMaxLength(16).IsRequired();
        b.Property(x => x.Category).HasColumnName("category").HasMaxLength(24).IsRequired();
        b.Property(x => x.Content).HasColumnName("content").IsRequired();
        b.Property(x => x.StartTime).HasColumnName("start_time").HasMaxLength(16);
        b.Property(x => x.EndTime).HasColumnName("end_time").HasMaxLength(16);
        b.Property(x => x.CallDurationMinutes).HasColumnName("call_duration_minutes");
        b.Property(x => x.RemarkDate).HasColumnName("remark_date");
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64).IsRequired();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");

        b.HasIndex(x => new { x.AccountId, x.CreatedAt }).HasDatabaseName("idx_remarks_account_created");
        b.HasIndex(x => new { x.DealId, x.CreatedAt }).HasDatabaseName("idx_remarks_deal_created");
    }
}

public class PgRemarkReminderConfiguration : IEntityTypeConfiguration<PgRemarkReminder>
{
    public void Configure(EntityTypeBuilder<PgRemarkReminder> b)
    {
        b.ToTable("remark_reminders");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.RemarkId).HasColumnName("remark_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.AccountId).HasColumnName("account_id").HasMaxLength(64);
        b.Property(x => x.DealId).HasColumnName("deal_id").HasMaxLength(64);
        b.Property(x => x.ReminderDate).HasColumnName("reminder_date");
        b.Property(x => x.ReminderTime).HasColumnName("reminder_time").HasMaxLength(16).IsRequired();
        b.Property(x => x.ReminderAction).HasColumnName("reminder_action").HasMaxLength(32).IsRequired();
        b.Property(x => x.ReminderPriority).HasColumnName("reminder_priority").HasMaxLength(16).IsRequired();
        b.Property(x => x.AssignedUserId).HasColumnName("assigned_user_id").HasMaxLength(64);
        b.Property(x => x.AssignedToType).HasColumnName("assigned_to_type").HasMaxLength(32);
        b.Property(x => x.AssignedGroup).HasColumnName("assigned_group").HasMaxLength(64);
        b.Property(x => x.ReminderNote).HasColumnName("reminder_note");
        b.Property(x => x.IsCompleted).HasColumnName("is_completed");
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64).IsRequired();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");

        b.HasOne<PgRemark>()
            .WithMany()
            .HasForeignKey(x => x.RemarkId)
            .OnDelete(DeleteBehavior.Restrict);

        b.HasIndex(x => new { x.AssignedUserId, x.IsCompleted }).HasDatabaseName("idx_reminders_assigned_status");
        b.HasIndex(x => x.ReminderDate).HasDatabaseName("idx_reminders_date");
    }
}
