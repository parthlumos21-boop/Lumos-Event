using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Configurations;

public class PgUserConfiguration : IEntityTypeConfiguration<PgUser>
{
    public void Configure(EntityTypeBuilder<PgUser> b)
    {
        b.ToTable("users");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.OwnerCode).HasColumnName("owner_code").IsRequired();
        b.Property(x => x.Name).HasColumnName("name").IsRequired();
        b.Property(x => x.Role).HasColumnName("role").HasMaxLength(32).IsRequired();
        b.Property(x => x.Department).HasColumnName("department").HasMaxLength(128).IsRequired();
        b.Property(x => x.Email).HasColumnName("email").HasMaxLength(256).IsRequired();
        b.Property(x => x.Password).HasColumnName("password").IsRequired();
        b.Property(x => x.PlainPassword).HasColumnName("plain_password");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => x.Email).IsUnique().HasDatabaseName("ux_users_email");
        b.HasIndex(x => x.OwnerCode).IsUnique().HasDatabaseName("ux_users_owner_code");
        b.HasIndex(x => x.Role).HasDatabaseName("idx_users_role");
    }
}

public class PgSessionConfiguration : IEntityTypeConfiguration<PgSession>
{
    public void Configure(EntityTypeBuilder<PgSession> b)
    {
        b.ToTable("sessions");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.UserId).HasColumnName("user_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.RefreshToken).HasColumnName("refresh_token").IsRequired();
        b.Property(x => x.UserAgent).HasColumnName("user_agent");
        b.Property(x => x.IsValid).HasColumnName("is_valid");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => x.RefreshToken).HasDatabaseName("idx_sessions_refresh_token");
        b.HasIndex(x => x.UserId).HasDatabaseName("idx_sessions_user_id");
    }
}

public class PgQRCodeConfiguration : IEntityTypeConfiguration<PgQRCode>
{
    public void Configure(EntityTypeBuilder<PgQRCode> b)
    {
        b.ToTable("lumos_qr_codes");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.CodeId).HasColumnName("code_id").HasMaxLength(128).IsRequired();
        b.Property(x => x.Title).HasColumnName("title").IsRequired();
        b.Property(x => x.TargetUrl).HasColumnName("target_url").IsRequired();
        b.Property(x => x.QrDataUrl).HasColumnName("qr_data_url").IsRequired();
        b.Property(x => x.Format).HasColumnName("format").HasMaxLength(32);
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(32);
        b.Property(x => x.MetadataJson).HasColumnName("metadata").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.CreatedByJson).HasColumnName("created_by").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => x.CodeId).IsUnique().HasDatabaseName("ux_lumos_qr_codes_code_id");
    }
}

public class PgGuestConfiguration : IEntityTypeConfiguration<PgGuest>
{
    public void Configure(EntityTypeBuilder<PgGuest> b)
    {
        b.ToTable("lumos_event");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.Relationship).HasColumnName("relationship").HasMaxLength(128);
        b.Property(x => x.GuestName).HasColumnName("guest_name").IsRequired();
        b.Property(x => x.GuestPhone).HasColumnName("guest_phone").HasMaxLength(64).IsRequired();
        b.Property(x => x.GuestEmail).HasColumnName("guest_email").HasMaxLength(256);
        b.Property(x => x.GuestCompany).HasColumnName("guest_company");
        b.Property(x => x.EventDate).HasColumnName("event_date");
        b.Property(x => x.Rating).HasColumnName("rating");
        b.Property(x => x.StaffRating).HasColumnName("staff_rating");
        b.Property(x => x.FollowUpRequired).HasColumnName("follow_up_required");
        b.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id").HasMaxLength(64);
        b.Property(x => x.CreatedByEmail).HasColumnName("created_by_email").HasMaxLength(256);
        b.Property(x => x.CreatedByRole).HasColumnName("created_by_role").HasMaxLength(32);

        b.Property(x => x.EventJson).HasColumnName("event").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.GuestJson).HasColumnName("guest").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.InterestsJson).HasColumnName("interests").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.FollowUpJson).HasColumnName("follow_up").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.FeedbackJson).HasColumnName("feedback").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.CreatedByJson).HasColumnName("created_by").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.UpdatedByJson).HasColumnName("updated_by").HasColumnType("jsonb");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => x.GuestPhone).HasDatabaseName("idx_lumos_event_guest_phone");
        b.HasIndex(x => x.CreatedAt).HasDatabaseName("idx_lumos_event_created_at");
        b.HasIndex(x => x.Relationship).HasDatabaseName("idx_lumos_event_relationship");
        b.HasIndex(x => x.CreatedByUserId).HasDatabaseName("idx_lumos_event_created_by_user");
        b.HasIndex(x => x.CreatedByEmail).HasDatabaseName("idx_lumos_event_created_by_email");
        b.HasIndex(x => x.InterestsJson).HasMethod("gin").HasDatabaseName("gin_lumos_event_interests");
    }
}

public class PgGuestActivityConfiguration : IEntityTypeConfiguration<PgGuestActivity>
{
    public void Configure(EntityTypeBuilder<PgGuestActivity> b)
    {
        b.ToTable("guest_activities");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.GuestId).HasColumnName("guest_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.ActivityType).HasColumnName("activity_type").HasMaxLength(64);
        b.Property(x => x.Title).HasColumnName("title");
        b.Property(x => x.Description).HasColumnName("description");
        b.Property(x => x.ActivityDate).HasColumnName("activity_date");
        b.Property(x => x.CreatedByJson).HasColumnName("created_by").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => new { x.GuestId, x.ActivityDate }).HasDatabaseName("idx_guest_activities_guest_date");
    }
}

public class PgGuestAuditLogConfiguration : IEntityTypeConfiguration<PgGuestAuditLog>
{
    public void Configure(EntityTypeBuilder<PgGuestAuditLog> b)
    {
        b.ToTable("guest_audit_logs");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.RecordId).HasColumnName("record_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.CollectionName).HasColumnName("collection_name").HasMaxLength(64);
        b.Property(x => x.Action).HasColumnName("action").HasMaxLength(32);
        b.Property(x => x.ChangedByJson).HasColumnName("changed_by").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.ChangedAt).HasColumnName("changed_at");
        b.Property(x => x.ChangesJson).HasColumnName("changes").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.Remarks).HasColumnName("remarks");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => new { x.RecordId, x.ChangedAt }).HasDatabaseName("idx_guest_audit_logs_rec_changed");
    }
}

public class PgAppointmentConfiguration : IEntityTypeConfiguration<PgAppointment>
{
    public void Configure(EntityTypeBuilder<PgAppointment> b)
    {
        b.ToTable("lumos_appointments");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.SrNo).HasColumnName("sr_no").HasMaxLength(64).IsRequired();
        b.Property(x => x.ClientName).HasColumnName("client_name").IsRequired();
        b.Property(x => x.Location).HasColumnName("location").IsRequired();
        b.Property(x => x.Contact).HasColumnName("contact").HasMaxLength(64).IsRequired();
        b.Property(x => x.Reference).HasColumnName("reference").HasMaxLength(128);
        b.Property(x => x.ReferenceName).HasColumnName("reference_name");
        b.Property(x => x.InternalReference).HasColumnName("internal_reference");
        b.Property(x => x.Requirements).HasColumnName("requirements");
        b.Property(x => x.AppointmentDate).HasColumnName("appointment_date");
        b.Property(x => x.AppointmentTime).HasColumnName("appointment_time").HasMaxLength(32);
        b.Property(x => x.Remark).HasColumnName("remark");
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(64);
        b.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id").HasMaxLength(64);
        b.Property(x => x.CreatedByJson).HasColumnName("created_by").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.UpdatedByJson).HasColumnName("updated_by").HasColumnType("jsonb");
        b.Property(x => x.LogActivityJson).HasColumnName("logactivity").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.FollowUpsJson).HasColumnName("follow_ups").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => x.SrNo).IsUnique().HasDatabaseName("ux_lumos_appointments_sr_no");
        b.HasIndex(x => new { x.AppointmentDate, x.CreatedAt }).HasDatabaseName("idx_lumos_appointments_date_created");
        b.HasIndex(x => new { x.Status, x.AppointmentDate }).HasDatabaseName("idx_lumos_appointments_status_date");
        b.HasIndex(x => x.FollowUpsJson).HasMethod("gin").HasDatabaseName("gin_lumos_appointments_follow_ups");
    }
}

public class PgAppointmentActivityConfiguration : IEntityTypeConfiguration<PgAppointmentActivity>
{
    public void Configure(EntityTypeBuilder<PgAppointmentActivity> b)
    {
        b.ToTable("appointment_activities");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.AppointmentId).HasColumnName("appointment_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.ActivityType).HasColumnName("activity_type").HasMaxLength(64);
        b.Property(x => x.Title).HasColumnName("title");
        b.Property(x => x.Description).HasColumnName("description");
        b.Property(x => x.ActivityDate).HasColumnName("activity_date");
        b.Property(x => x.CreatedByJson).HasColumnName("created_by").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => new { x.AppointmentId, x.ActivityDate }).HasDatabaseName("idx_appt_activities_appt_date");
    }
}

public class PgAppointmentAuditLogConfiguration : IEntityTypeConfiguration<PgAppointmentAuditLog>
{
    public void Configure(EntityTypeBuilder<PgAppointmentAuditLog> b)
    {
        b.ToTable("appointment_audit_logs");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.RecordId).HasColumnName("record_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.CollectionName).HasColumnName("collection_name").HasMaxLength(64);
        b.Property(x => x.Action).HasColumnName("action").HasMaxLength(32);
        b.Property(x => x.ChangedByJson).HasColumnName("changed_by").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.ChangedAt).HasColumnName("changed_at");
        b.Property(x => x.ChangesJson).HasColumnName("changes").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.Remarks).HasColumnName("remarks");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => new { x.RecordId, x.ChangedAt }).HasDatabaseName("idx_appt_audit_logs_rec_changed");
    }
}

public class PgLeadAccountConfiguration : IEntityTypeConfiguration<PgLeadAccount>
{
    public void Configure(EntityTypeBuilder<PgLeadAccount> b)
    {
        b.ToTable("leads");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.LegacyId).HasColumnName("legacy_id").HasMaxLength(128);
        b.Property(x => x.AccountNo).HasColumnName("account_no");
        b.Property(x => x.AccountNumber).HasColumnName("account_number").HasMaxLength(64);
        b.Property(x => x.AccountName).HasColumnName("account_name").IsRequired();
        b.Property(x => x.CustomerName).HasColumnName("customer_name");
        b.Property(x => x.VerticalName).HasColumnName("vertical_name");
        b.Property(x => x.AccountOwner).HasColumnName("account_owner");
        b.Property(x => x.AccountOwnerEmail).HasColumnName("account_owner_email");
        b.Property(x => x.OwnerUserId).HasColumnName("owner_user_id").HasMaxLength(64);
        b.Property(x => x.OwnerCode).HasColumnName("owner_code");
        b.Property(x => x.ReassignedAt).HasColumnName("reassigned_at");
        b.Property(x => x.AccountCategory).HasColumnName("account_category");
        b.Property(x => x.AccountSource).HasColumnName("account_source");
        b.Property(x => x.IndustryType).HasColumnName("industry_type");
        b.Property(x => x.CustomerType).HasColumnName("customer_type");
        b.Property(x => x.State).HasColumnName("state");
        b.Property(x => x.City).HasColumnName("city");
        b.Property(x => x.Pincode).HasColumnName("pincode");
        b.Property(x => x.Address).HasColumnName("address");
        b.Property(x => x.Remark).HasColumnName("remark");
        b.Property(x => x.AccountDate).HasColumnName("account_date");
        b.Property(x => x.ConsultantName).HasColumnName("consultant_name");
        b.Property(x => x.InquiryRefNo).HasColumnName("inquiry_ref_no");
        b.Property(x => x.InquiryRefDate).HasColumnName("inquiry_ref_date");
        b.Property(x => x.ProjectName).HasColumnName("project_name");
        b.Property(x => x.ProjectType).HasColumnName("project_type");
        b.Property(x => x.ProductCategory).HasColumnName("product_category");
        b.Property(x => x.DealDate).HasColumnName("deal_date");
        b.Property(x => x.DealType).HasColumnName("deal_type");
        b.Property(x => x.DealOwner).HasColumnName("deal_owner");
        b.Property(x => x.Description).HasColumnName("description");
        b.Property(x => x.PoValue).HasColumnName("po_value");
        b.Property(x => x.DealValue).HasColumnName("deal_value");
        b.Property(x => x.PmcName).HasColumnName("pmc_name");
        b.Property(x => x.ExpectedClosureDate).HasColumnName("expected_closure_date");
        b.Property(x => x.Probability).HasColumnName("probability");
        b.Property(x => x.CustomerRefNo).HasColumnName("customer_ref_no");
        b.Property(x => x.CustomerRefDate).HasColumnName("customer_ref_date");
        b.Property(x => x.Gstin).HasColumnName("gstin");
        b.Property(x => x.JobNo).HasColumnName("job_no");
        b.Property(x => x.QuotationStatus).HasColumnName("quotation_status");
        b.Property(x => x.OrderStatus).HasColumnName("order_status");
        b.Property(x => x.ContactPerson).HasColumnName("contact_person");
        b.Property(x => x.Designation).HasColumnName("designation");
        b.Property(x => x.ContactEmail).HasColumnName("contact_email");
        b.Property(x => x.ContactMobile).HasColumnName("contact_mobile");
        b.Property(x => x.SecondaryPhone).HasColumnName("secondary_phone");
        b.Property(x => x.ContactsJson).HasColumnName("contacts").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(64);
        b.Property(x => x.ReasonForLost).HasColumnName("reason_for_lost").HasMaxLength(128);
        b.Property(x => x.LostDate).HasColumnName("lost_date");
        b.Property(x => x.WonDate).HasColumnName("won_date");
        b.Property(x => x.StatusDate).HasColumnName("status_date");
        b.Property(x => x.CustomerPriority).HasColumnName("customer_priority").HasMaxLength(32);
        b.Property(x => x.FormType).HasColumnName("form_type").HasMaxLength(32);
        b.Property(x => x.IsDeleted).HasColumnName("is_deleted");
        b.Property(x => x.DeletedAt).HasColumnName("deleted_at");
        b.Property(x => x.DeletedBy).HasColumnName("deleted_by").HasMaxLength(64);
        b.Property(x => x.CompanyId).HasColumnName("company_id").HasMaxLength(64);
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64);
        b.Property(x => x.CreatedByName).HasColumnName("created_by_name");
        b.Property(x => x.CreatedByEmail).HasColumnName("created_by_email");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => new { x.IsDeleted, x.CreatedAt }).HasDatabaseName("idx_leads_deleted_created");
        b.HasIndex(x => new { x.OwnerUserId, x.IsDeleted, x.CreatedAt }).HasDatabaseName("idx_leads_owner_deleted");
        b.HasIndex(x => x.AccountNo).HasDatabaseName("idx_leads_account_no");
        b.HasIndex(x => x.Status).HasDatabaseName("idx_leads_status");
        b.HasIndex(x => new { x.OwnerCode, x.Status }).HasDatabaseName("idx_leads_owner_code_status");
    }
}

public class PgDealConfiguration : IEntityTypeConfiguration<PgDeal>
{
    public void Configure(EntityTypeBuilder<PgDeal> b)
    {
        b.ToTable("deals");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.LegacyId).HasColumnName("legacy_id").HasMaxLength(128);
        b.Property(x => x.DealNumber).HasColumnName("deal_number").HasMaxLength(64);
        b.Property(x => x.DealName).HasColumnName("deal_name").IsRequired();
        b.Property(x => x.Title).HasColumnName("title");
        b.Property(x => x.AccountId).HasColumnName("account_id").HasMaxLength(64);
        b.Property(x => x.AccountNumber).HasColumnName("account_number").HasMaxLength(64);
        b.Property(x => x.LinkedAccountName).HasColumnName("linked_account_name");
        b.Property(x => x.LinkedAccountNumber).HasColumnName("linked_account_number").HasMaxLength(64);
        b.Property(x => x.CustomerName).HasColumnName("customer_name");
        b.Property(x => x.CustomerNumber).HasColumnName("customer_number").HasMaxLength(64);
        b.Property(x => x.SourceType).HasColumnName("source_type").HasMaxLength(32);
        b.Property(x => x.SourceId).HasColumnName("source_id").HasMaxLength(64);
        b.Property(x => x.DealOwner).HasColumnName("deal_owner");
        b.Property(x => x.DealOwnerEmail).HasColumnName("deal_owner_email");
        b.Property(x => x.OwnerUserId).HasColumnName("owner_user_id").HasMaxLength(64);
        b.Property(x => x.OwnerCode).HasColumnName("owner_code");
        b.Property(x => x.ReassignedAt).HasColumnName("reassigned_at");
        b.Property(x => x.IsDeleted).HasColumnName("is_deleted");
        b.Property(x => x.DeletedAt).HasColumnName("deleted_at");
        b.Property(x => x.DeletedBy).HasColumnName("deleted_by").HasMaxLength(64);
        b.Property(x => x.DealDate).HasColumnName("deal_date");
        b.Property(x => x.ProjectName).HasColumnName("project_name");
        b.Property(x => x.DealType).HasColumnName("deal_type");
        b.Property(x => x.Description).HasColumnName("description");
        b.Property(x => x.DealValue).HasColumnName("deal_value");
        b.Property(x => x.PoValue).HasColumnName("po_value");
        b.Property(x => x.Currency).HasColumnName("currency").HasMaxLength(16);
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(64);
        b.Property(x => x.ReasonForLost).HasColumnName("reason_for_lost").HasMaxLength(128);
        b.Property(x => x.LostDate).HasColumnName("lost_date");
        b.Property(x => x.WonDate).HasColumnName("won_date");
        b.Property(x => x.StatusDate).HasColumnName("status_date");
        b.Property(x => x.Probability).HasColumnName("probability");
        b.Property(x => x.ExpectedClosureDate).HasColumnName("expected_closure_date");
        b.Property(x => x.ProductCategory).HasColumnName("product_category");
        b.Property(x => x.ConsultantName).HasColumnName("consultant_name");
        b.Property(x => x.PmcName).HasColumnName("pmc_name");
        b.Property(x => x.Address).HasColumnName("address");
        b.Property(x => x.City).HasColumnName("city");
        b.Property(x => x.State).HasColumnName("state");
        b.Property(x => x.CustomerRefNo).HasColumnName("customer_ref_no");
        b.Property(x => x.CustomerRefDate).HasColumnName("customer_ref_date");
        b.Property(x => x.Gstin).HasColumnName("gstin");
        b.Property(x => x.JobNo).HasColumnName("job_no");
        b.Property(x => x.QuotationStatus).HasColumnName("quotation_status");
        b.Property(x => x.OrderStatus).HasColumnName("order_status");
        b.Property(x => x.PoConverted).HasColumnName("po_converted");
        b.Property(x => x.PoNumber).HasColumnName("po_number");
        b.Property(x => x.PoDate).HasColumnName("po_date");
        b.Property(x => x.PoConvertedAt).HasColumnName("po_converted_at");
        b.Property(x => x.PoConvertedBy).HasColumnName("po_converted_by");
        b.Property(x => x.ContactPerson).HasColumnName("contact_person");
        b.Property(x => x.Designation).HasColumnName("designation");
        b.Property(x => x.ContactEmail).HasColumnName("contact_email");
        b.Property(x => x.ContactMobile).HasColumnName("contact_mobile");
        b.Property(x => x.SecondaryPhone).HasColumnName("secondary_phone");
        b.Property(x => x.ContactsJson).HasColumnName("contacts").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.CompanyId).HasColumnName("company_id").HasMaxLength(64);
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64);
        b.Property(x => x.CreatedByName).HasColumnName("created_by_name");
        b.Property(x => x.CreatedByEmail).HasColumnName("created_by_email");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => new { x.OwnerUserId, x.CreatedAt }).HasDatabaseName("idx_deals_owner_created");
        b.HasIndex(x => new { x.AccountId, x.CreatedAt }).HasDatabaseName("idx_deals_account_created");
        b.HasIndex(x => x.Status).HasDatabaseName("idx_deals_status");
        b.HasIndex(x => x.PoConverted).HasDatabaseName("idx_deals_po_converted");
        b.HasIndex(x => new { x.OwnerCode, x.Status }).HasDatabaseName("idx_deals_owner_code_status");
        b.HasIndex(x => new { x.IsDeleted, x.CreatedAt }).HasDatabaseName("idx_deals_deleted_created");
    }
}

public class PgCrmActivityConfiguration : IEntityTypeConfiguration<PgCrmActivity>
{
    public void Configure(EntityTypeBuilder<PgCrmActivity> b)
    {
        b.ToTable("crm_activities");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.EntityType).HasColumnName("entity_type").HasMaxLength(32).IsRequired();
        b.Property(x => x.EntityId).HasColumnName("entity_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.Tab).HasColumnName("tab").HasMaxLength(32);
        b.Property(x => x.Title).HasColumnName("title").IsRequired();
        b.Property(x => x.Notes).HasColumnName("notes");
        b.Property(x => x.MetadataJson).HasColumnName("metadata").HasColumnType("jsonb");
        b.Property(x => x.FollowUpDate).HasColumnName("follow_up_date");
        b.Property(x => x.FollowUpStatus).HasColumnName("follow_up_status").HasMaxLength(32);
        b.Property(x => x.AssignedTo).HasColumnName("assigned_to");
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64);
        b.Property(x => x.CreatedByName).HasColumnName("created_by_name");
        b.Property(x => x.CreatedByEmail).HasColumnName("created_by_email");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => new { x.EntityType, x.EntityId, x.CreatedAt }).HasDatabaseName("idx_crm_activities_entity");
    }
}

public class PgCrmQuotationConfiguration : IEntityTypeConfiguration<PgCrmQuotation>
{
    public void Configure(EntityTypeBuilder<PgCrmQuotation> b)
    {
        b.ToTable("crm_quotations");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.QuotationNumber).HasColumnName("quotation_number").HasMaxLength(96).IsRequired();
        b.Property(x => x.QuoteNumber).HasColumnName("quote_number").HasMaxLength(96);
        b.Property(x => x.QuotationSequence).HasColumnName("quotation_sequence");
        b.Property(x => x.QuotationSequenceMonth).HasColumnName("quotation_sequence_month");
        b.Property(x => x.EntityType).HasColumnName("entity_type").HasMaxLength(32).IsRequired();
        b.Property(x => x.EntityId).HasColumnName("entity_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.CustomerId).HasColumnName("customer_id").HasMaxLength(64);
        b.Property(x => x.DealId).HasColumnName("deal_id").HasMaxLength(64);
        b.Property(x => x.QuotationContext).HasColumnName("quotation_context").HasMaxLength(32).IsRequired();
        b.Property(x => x.ParentQuotationId).HasColumnName("parent_quotation_id").HasMaxLength(64);
        b.Property(x => x.RevisionNo).HasColumnName("revision_no");
        b.Property(x => x.RevisionCode).HasColumnName("revision_code").HasMaxLength(16).IsRequired();
        b.Property(x => x.RevisionReason).HasColumnName("revision_reason");
        b.Property(x => x.QuotationStatus).HasColumnName("quotation_status").HasMaxLength(32).IsRequired();
        b.Property(x => x.CustomerName).HasColumnName("customer_name");
        b.Property(x => x.ProjectName).HasColumnName("project_name");
        b.Property(x => x.ProductGroup).HasColumnName("product_group");
        b.Property(x => x.ProductName).HasColumnName("product_name");
        b.Property(x => x.HsnCode).HasColumnName("hsn_code").HasMaxLength(32);
        b.Property(x => x.TtaOrg).HasColumnName("tta_org");
        b.Property(x => x.AccountOwner).HasColumnName("account_owner");
        b.Property(x => x.SelectedAccountOwner).HasColumnName("selected_account_owner");
        b.Property(x => x.ItemsJson).HasColumnName("items").HasColumnType("jsonb").IsRequired();
        b.Property(x => x.SubTotal).HasColumnName("sub_total");
        b.Property(x => x.DiscountAmount).HasColumnName("discount_amount");
        b.Property(x => x.TaxPercent).HasColumnName("tax_percent");
        b.Property(x => x.TaxAmount).HasColumnName("tax_amount");
        b.Property(x => x.TotalAmount).HasColumnName("total_amount");
        b.Property(x => x.Currency).HasColumnName("currency").HasMaxLength(16).IsRequired();
        b.Property(x => x.ValidUntil).HasColumnName("valid_until");
        b.Property(x => x.Notes).HasColumnName("notes");
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(32);
        b.Property(x => x.Version).HasColumnName("version").IsConcurrencyToken();
        b.Property(x => x.MetadataJson).HasColumnName("metadata").HasColumnType("jsonb");
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64);
        b.Property(x => x.CreatedByName).HasColumnName("created_by_name");
        b.Property(x => x.CreatedByEmail).HasColumnName("created_by_email");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => x.QuotationNumber).IsUnique().HasDatabaseName("ux_crm_quotations_number");
        b.HasIndex(x => x.QuoteNumber).HasDatabaseName("idx_crm_quotations_quote_no");
        b.HasIndex(x => new { x.QuotationContext, x.EntityId, x.CreatedAt }).HasDatabaseName("idx_crm_quotations_context_entity");
        b.HasIndex(x => new { x.EntityType, x.EntityId, x.CreatedAt }).HasDatabaseName("idx_crm_quotations_entity");
        b.HasIndex(x => x.ParentQuotationId).HasDatabaseName("idx_crm_quotations_parent");
        b.HasIndex(x => x.Status).HasDatabaseName("idx_crm_quotations_status");
    }
}

public class PgCrmReminderConfiguration : IEntityTypeConfiguration<PgCrmReminder>
{
    public void Configure(EntityTypeBuilder<PgCrmReminder> b)
    {
        b.ToTable("crm_reminders");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.EntityType).HasColumnName("entity_type").HasMaxLength(32).IsRequired();
        b.Property(x => x.EntityId).HasColumnName("entity_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.Title).HasColumnName("title").IsRequired();
        b.Property(x => x.Description).HasColumnName("description");
        b.Property(x => x.RemindAt).HasColumnName("remind_at");
        b.Property(x => x.AssignedToUserId).HasColumnName("assigned_to_user_id").HasMaxLength(64);
        b.Property(x => x.AssignedToName).HasColumnName("assigned_to_name");
        b.Property(x => x.AssignedToEmail).HasColumnName("assigned_to_email").HasMaxLength(255);
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(32);
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64);
        b.Property(x => x.CreatedByName).HasColumnName("created_by_name");
        b.Property(x => x.CreatedByEmail).HasColumnName("created_by_email");
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");
        b.Property(x => x.LegacyDataJson).HasColumnName("legacy_data").HasColumnType("jsonb");

        b.HasIndex(x => new { x.EntityType, x.EntityId, x.RemindAt }).HasDatabaseName("idx_crm_reminders_entity_remind");
        b.HasIndex(x => x.Status).HasDatabaseName("idx_crm_reminders_status");
    }
}

public class PgNavigationViewConfiguration : IEntityTypeConfiguration<PgNavigationView>
{
    public void Configure(EntityTypeBuilder<PgNavigationView> b)
    {
        b.ToTable("navigation_views");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.TabName).HasColumnName("tab_name").HasMaxLength(100).IsRequired();
        b.Property(x => x.Icon).HasColumnName("icon").HasMaxLength(50).IsRequired();
        b.Property(x => x.ModuleKey).HasColumnName("module_key").HasMaxLength(80).IsRequired();
        b.Property(x => x.PageKey).HasColumnName("page_key").HasMaxLength(80).IsRequired();
        b.Property(x => x.RoutePath).HasColumnName("route_path").HasMaxLength(255).IsRequired();
        b.Property(x => x.DisplayPosition).HasColumnName("display_position");
        b.Property(x => x.IsDefault).HasColumnName("is_default");
        b.Property(x => x.IsActive).HasColumnName("is_active");
        b.Property(x => x.CreatedBy).HasColumnName("created_by").HasMaxLength(64);
        b.Property(x => x.CreatedByName).HasColumnName("created_by_name").HasMaxLength(150);
        b.Property(x => x.CreatedByEmail).HasColumnName("created_by_email").HasMaxLength(255);
        b.Property(x => x.UpdatedBy).HasColumnName("updated_by").HasMaxLength(64);
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");

        b.HasIndex(x => x.DisplayPosition).HasDatabaseName("idx_navigation_views_position");
        b.HasIndex(x => x.IsActive).HasDatabaseName("idx_navigation_views_active");
    }
}

public class PgNavigationViewRoleConfiguration : IEntityTypeConfiguration<PgNavigationViewRole>
{
    public void Configure(EntityTypeBuilder<PgNavigationViewRole> b)
    {
        b.ToTable("navigation_view_roles");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.NavigationViewId).HasColumnName("navigation_view_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.RoleName).HasColumnName("role_name").HasMaxLength(32).IsRequired();

        b.HasOne(x => x.NavigationView)
            .WithMany(v => v.Roles)
            .HasForeignKey(x => x.NavigationViewId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasIndex(x => new { x.NavigationViewId, x.RoleName })
            .IsUnique()
            .HasDatabaseName("uq_navigation_view_roles_view_role");
        b.HasIndex(x => new { x.RoleName, x.NavigationViewId })
            .HasDatabaseName("idx_navigation_view_roles_role_view");
    }
}

public class PgUserGroupConfiguration : IEntityTypeConfiguration<PgUserGroup>
{
    public void Configure(EntityTypeBuilder<PgUserGroup> b)
    {
        b.ToTable("user_groups");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.GroupName).HasColumnName("group_name").HasMaxLength(150).IsRequired();
        b.Property(x => x.CompanyId).HasColumnName("company_id");
        b.Property(x => x.CompanyName).HasColumnName("company_name").HasMaxLength(80);
        b.Property(x => x.Role).HasColumnName("role").HasMaxLength(32).IsRequired();
        b.Property(x => x.Designation).HasColumnName("designation").HasMaxLength(80);
        b.Property(x => x.State).HasColumnName("state").HasMaxLength(80);
        b.Property(x => x.City).HasColumnName("city").HasMaxLength(80);
        b.Property(x => x.Description).HasColumnName("description").HasMaxLength(500);
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(20).IsRequired();
        b.Property(x => x.CreatedByUserId).HasColumnName("created_by_user_id").HasMaxLength(64);
        b.Property(x => x.CreatedAt).HasColumnName("created_at");
        b.Property(x => x.UpdatedAt).HasColumnName("updated_at");

        b.HasIndex(x => x.Status).HasDatabaseName("idx_user_groups_status");
        b.HasIndex(x => x.CompanyId).HasDatabaseName("idx_user_groups_company");
        b.HasIndex(x => x.GroupName).HasDatabaseName("idx_user_groups_name");
    }
}

public class PgUserGroupMemberConfiguration : IEntityTypeConfiguration<PgUserGroupMember>
{
    public void Configure(EntityTypeBuilder<PgUserGroupMember> b)
    {
        b.ToTable("user_group_members");
        b.HasKey(x => x.Id);
        b.Property(x => x.Id).HasColumnName("id").HasMaxLength(64);
        b.Property(x => x.GroupId).HasColumnName("group_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.UserId).HasColumnName("user_id").HasMaxLength(64).IsRequired();
        b.Property(x => x.AddedByUserId).HasColumnName("added_by_user_id").HasMaxLength(64);
        b.Property(x => x.AddedAt).HasColumnName("added_at");
        b.Property(x => x.Status).HasColumnName("status").HasMaxLength(20).IsRequired();

        b.HasOne(x => x.Group)
            .WithMany(g => g.Members)
            .HasForeignKey(x => x.GroupId)
            .OnDelete(DeleteBehavior.Cascade);

        b.HasIndex(x => new { x.GroupId, x.UserId })
            .IsUnique()
            .HasDatabaseName("uq_user_group_members_group_user");
        b.HasIndex(x => x.UserId).HasDatabaseName("idx_user_group_members_user");
    }
}
