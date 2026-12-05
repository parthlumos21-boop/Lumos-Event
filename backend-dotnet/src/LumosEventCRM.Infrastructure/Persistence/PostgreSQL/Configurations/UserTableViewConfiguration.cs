using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Configurations;

public class PgUserTableViewConfiguration : IEntityTypeConfiguration<PgUserTableView>
{
    public void Configure(EntityTypeBuilder<PgUserTableView> b)
    {
        b.ToTable("user_table_views");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.UserId).HasColumnName("user_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.ModuleKey).HasColumnName("module_key").HasMaxLength(64).IsRequired();
        b.Property(x => x.ViewScope).HasColumnName("view_scope").HasMaxLength(16).IsRequired();
        b.Property(x => x.ViewName).HasColumnName("view_name").HasMaxLength(100).IsRequired();
        b.Property(x => x.ColumnConfigJson).HasColumnName("column_config").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.IsDefault).HasColumnName("is_default").HasDefaultValue(false);
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");

        b.HasIndex(x => new { x.UserId, x.ModuleKey, x.ViewScope })
            .HasDatabaseName("idx_user_table_views_owner_module");

        b.HasIndex(x => new { x.UserId, x.ModuleKey, x.ViewScope, x.ViewName })
            .IsUnique()
            .HasDatabaseName("uq_user_table_views_name");

        b.HasIndex(x => new { x.UserId, x.ModuleKey, x.ViewScope })
            .IsUnique()
            .HasFilter("is_default = TRUE")
            .HasDatabaseName("uq_user_table_views_default");
    }
}
