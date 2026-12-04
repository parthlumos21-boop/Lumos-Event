using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Configurations;

public class PgQuotationNumberCounterConfiguration : IEntityTypeConfiguration<PgQuotationNumberCounter>
{
    public void Configure(EntityTypeBuilder<PgQuotationNumberCounter> b)
    {
        b.ToTable("quotation_number_counters");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.FinancialYear).HasColumnName("financial_year").IsRequired();
        b.Property(x => x.Sequence).HasColumnName("sequence").IsRequired();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");

        b.HasIndex(x => x.FinancialYear).IsUnique().HasDatabaseName("ux_quotation_counters_fy");
    }
}

public class PgQuotationRevisionConfiguration : IEntityTypeConfiguration<PgQuotationRevision>
{
    public void Configure(EntityTypeBuilder<PgQuotationRevision> b)
    {
        b.ToTable("quotation_revisions");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.QuotationId).HasColumnName("quotation_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.ParentQuotationId).HasColumnName("parent_quotation_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.QuotationContext).HasColumnName("quotation_context").HasMaxLength(32).IsRequired();
        b.Property(x => x.RevisionNo).HasColumnName("revision_no").IsRequired();
        b.Property(x => x.RevisionCode).HasColumnName("revision_code").HasMaxLength(16).IsRequired();
        b.Property(x => x.RevisionReason).HasColumnName("revision_reason");
        b.Property(x => x.QuotationNumber).HasColumnName("quotation_number").HasMaxLength(96).IsRequired();
        b.Property(x => x.TotalAmount).HasColumnName("total_amount").HasColumnType("numeric(18,2)");
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(32).IsRequired();
        b.Property(x => x.OwnerId).HasColumnName("owner_id").HasMaxLength(64);
        b.Property(x => x.OwnerName).HasColumnName("owner_name");
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64);
        b.Property(x => x.CreatedByName).HasColumnName("created_by_name");
        b.Property(x => x.ApprovedBy).HasColumnName("approved_by").HasMaxLength(64);
        b.Property(x => x.ApprovedAt).HasColumnName("approved_at");
        b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");

        b.HasIndex(x => x.QuotationId).HasDatabaseName("idx_quotation_revisions_qid");
        b.HasIndex(x => new { x.ParentQuotationId, x.RevisionNo }).IsUnique().HasDatabaseName("ux_quotation_revisions_parent_no");
        b.HasIndex(x => new { x.ParentQuotationId, x.RevisionCode }).IsUnique().HasDatabaseName("ux_quotation_revisions_parent_code");
    }
}

public class PgRevisionApprovalConfiguration : IEntityTypeConfiguration<PgRevisionApproval>
{
    public void Configure(EntityTypeBuilder<PgRevisionApproval> b)
    {
        b.ToTable("revision_approvals");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.RevisionId).HasColumnName("revision_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.Action).HasColumnName("action").HasMaxLength(32).IsRequired();
        b.Property(x => x.Remarks).HasColumnName("remarks");
        b.Property(x => x.ActionBy).HasColumnName("action_by").HasMaxLength(64);
        b.Property(x => x.ActionByName).HasColumnName("action_by_name");
        b.Property(x => x.ActionAt).HasColumnName("action_at");

        b.HasIndex(x => x.RevisionId).HasDatabaseName("idx_revision_approvals_rev");
    }
}

public class PgQuotationOwnershipHistoryConfiguration : IEntityTypeConfiguration<PgQuotationOwnershipHistory>
{
    public void Configure(EntityTypeBuilder<PgQuotationOwnershipHistory> b)
    {
        b.ToTable("quotation_ownership_history");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.QuotationId).HasColumnName("quotation_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.PreviousOwnerId).HasColumnName("previous_owner_id").HasMaxLength(64);
        b.Property(x => x.PreviousOwnerName).HasColumnName("previous_owner_name");
        b.Property(x => x.NewOwnerId).HasColumnName("new_owner_id").HasMaxLength(64);
        b.Property(x => x.NewOwnerName).HasColumnName("new_owner_name");
        b.Property(x => x.ReassignedBy).HasColumnName("reassigned_by").HasMaxLength(64);
        b.Property(x => x.ReassignedAt).HasColumnName("reassigned_at");
        b.Property(x => x.Remarks).HasColumnName("remarks");

        b.HasIndex(x => x.QuotationId).HasDatabaseName("idx_quotation_ownership_qid");
    }
}

public class PgQuotationRevisionAmountConfiguration : IEntityTypeConfiguration<PgQuotationRevisionAmount>
{
    public void Configure(EntityTypeBuilder<PgQuotationRevisionAmount> b)
    {
        b.ToTable("quotation_revision_amounts");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.QuotationId).HasColumnName("quotation_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.ParentQuotationId).HasColumnName("parent_quotation_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.QuotationContext).HasColumnName("quotation_context").HasMaxLength(32).IsRequired();
        b.Property(x => x.RevisionCode).HasColumnName("revision_code").HasMaxLength(16).IsRequired();
        b.Property(x => x.Amount).HasColumnName("amount").HasColumnType("numeric(18,2)");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");

        b.HasIndex(x => new { x.ParentQuotationId, x.RevisionCode })
            .IsUnique()
            .HasDatabaseName("ux_quotation_rev_amounts_parent_code");
    }
}

public class PgQuotationLineItemConfiguration : IEntityTypeConfiguration<PgQuotationLineItem>
{
    public void Configure(EntityTypeBuilder<PgQuotationLineItem> b)
    {
        b.ToTable("quotation_line_items");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.QuotationId).HasColumnName("quotation_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.ProductName).HasColumnName("product_name");
        b.Property(x => x.ProductGroup).HasColumnName("product_group");
        b.Property(x => x.Hsn).HasColumnName("hsn").HasMaxLength(32);
        b.Property(x => x.Description).HasColumnName("description").IsRequired();
        b.Property(x => x.Quantity).HasColumnName("quantity").HasColumnType("numeric(18,2)");
        b.Property(x => x.Unit).HasColumnName("unit").HasMaxLength(32);
        b.Property(x => x.UnitPrice).HasColumnName("unit_price").HasColumnType("numeric(18,2)");
        b.Property(x => x.Discount).HasColumnName("discount").HasColumnType("numeric(18,2)");
        b.Property(x => x.TaxRate).HasColumnName("tax_rate").HasColumnType("numeric(8,2)");
        b.Property(x => x.TaxAmount).HasColumnName("tax_amount").HasColumnType("numeric(18,2)");
        b.Property(x => x.TotalAmount).HasColumnName("total_amount").HasColumnType("numeric(18,2)");
        b.Property(x => x.LineOrder).HasColumnName("line_order");

        b.HasIndex(x => x.QuotationId).HasDatabaseName("idx_quotation_line_items_qid");
    }
}

public class PgQuotationAttachmentConfiguration : IEntityTypeConfiguration<PgQuotationAttachment>
{
    public void Configure(EntityTypeBuilder<PgQuotationAttachment> b)
    {
        b.ToTable("quotation_attachments");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.QuotationId).HasColumnName("quotation_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.RevisionId).HasColumnName("revision_id").HasMaxLength(64);
        b.Property(x => x.FileName).HasColumnName("file_name").HasMaxLength(255).IsRequired();
        b.Property(x => x.ContentType).HasColumnName("content_type").HasMaxLength(128).IsRequired();
        b.Property(x => x.FileSize).HasColumnName("file_size");
        b.Property(x => x.StoragePath).HasColumnName("storage_path").HasMaxLength(512).IsRequired();
        b.Property(x => x.UploadedBy).HasColumnName("uploaded_by").HasMaxLength(64);
        b.Property(x => x.UploadedByName).HasColumnName("uploaded_by_name").HasMaxLength(128);
        b.Property(x => x.CreatedAt).HasColumnName("created_at");

        b.HasIndex(x => new { x.QuotationId, x.RevisionId }).HasDatabaseName("idx_quotation_attachments_qid_rid");
    }
}
