using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Migrations
{
    /// <inheritdoc />
    public partial class InitialPostgreSqlSchema : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateSequence(
                name: "seq_appointments_sr_no",
                startValue: 1011L);

            migrationBuilder.CreateSequence(
                name: "seq_deals_number",
                startValue: 1002L);

            migrationBuilder.CreateSequence(
                name: "seq_leads_account_no",
                startValue: 1002L);

            migrationBuilder.CreateSequence(
                name: "seq_quotations_number");

            migrationBuilder.CreateTable(
                name: "appointment_activities",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    appointment_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    activity_type = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    title = table.Column<string>(type: "text", nullable: false),
                    description = table.Column<string>(type: "text", nullable: false),
                    activity_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<string>(type: "jsonb", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_appointment_activities", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "appointment_audit_logs",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    record_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    collection_name = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    action = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    changed_by = table.Column<string>(type: "jsonb", nullable: false),
                    changed_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    changes = table.Column<string>(type: "jsonb", nullable: false),
                    remarks = table.Column<string>(type: "text", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_appointment_audit_logs", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "crm_activities",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    entity_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    entity_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    tab = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    title = table.Column<string>(type: "text", nullable: false),
                    notes = table.Column<string>(type: "text", nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: true),
                    follow_up_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    follow_up_status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    assigned_to = table.Column<string>(type: "text", nullable: true),
                    created_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by_name = table.Column<string>(type: "text", nullable: true),
                    created_by_email = table.Column<string>(type: "text", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_activities", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "crm_quotations",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    quotation_number = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    entity_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    entity_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    customer_name = table.Column<string>(type: "text", nullable: true),
                    project_name = table.Column<string>(type: "text", nullable: true),
                    items = table.Column<string>(type: "jsonb", nullable: false),
                    sub_total = table.Column<double>(type: "double precision", nullable: false),
                    tax_percent = table.Column<double>(type: "double precision", nullable: false),
                    tax_amount = table.Column<double>(type: "double precision", nullable: false),
                    total_amount = table.Column<double>(type: "double precision", nullable: false),
                    valid_until = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    notes = table.Column<string>(type: "text", nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    created_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by_name = table.Column<string>(type: "text", nullable: true),
                    created_by_email = table.Column<string>(type: "text", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_quotations", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "crm_reminders",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    entity_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    entity_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    title = table.Column<string>(type: "text", nullable: false),
                    description = table.Column<string>(type: "text", nullable: true),
                    remind_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    assigned_to_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    assigned_to_name = table.Column<string>(type: "text", nullable: true),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    created_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by_name = table.Column<string>(type: "text", nullable: true),
                    created_by_email = table.Column<string>(type: "text", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_reminders", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "deals",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    legacy_id = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    deal_number = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    deal_name = table.Column<string>(type: "text", nullable: false),
                    title = table.Column<string>(type: "text", nullable: true),
                    account_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    account_number = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    linked_account_name = table.Column<string>(type: "text", nullable: true),
                    linked_account_number = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    customer_name = table.Column<string>(type: "text", nullable: true),
                    customer_number = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    source_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    source_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    deal_owner = table.Column<string>(type: "text", nullable: true),
                    deal_owner_email = table.Column<string>(type: "text", nullable: true),
                    owner_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    deal_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    project_name = table.Column<string>(type: "text", nullable: true),
                    deal_type = table.Column<string>(type: "text", nullable: true),
                    description = table.Column<string>(type: "text", nullable: true),
                    deal_value = table.Column<double>(type: "double precision", nullable: false),
                    po_value = table.Column<double>(type: "double precision", nullable: false),
                    currency = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    status = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    probability = table.Column<double>(type: "double precision", nullable: false),
                    expected_closure_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    product_category = table.Column<string>(type: "text", nullable: true),
                    consultant_name = table.Column<string>(type: "text", nullable: true),
                    pmc_name = table.Column<string>(type: "text", nullable: true),
                    address = table.Column<string>(type: "text", nullable: true),
                    city = table.Column<string>(type: "text", nullable: true),
                    state = table.Column<string>(type: "text", nullable: true),
                    customer_ref_no = table.Column<string>(type: "text", nullable: true),
                    customer_ref_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    gstin = table.Column<string>(type: "text", nullable: true),
                    job_no = table.Column<string>(type: "text", nullable: true),
                    quotation_status = table.Column<string>(type: "text", nullable: true),
                    order_status = table.Column<string>(type: "text", nullable: true),
                    po_converted = table.Column<bool>(type: "boolean", nullable: false),
                    po_number = table.Column<string>(type: "text", nullable: true),
                    po_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    po_converted_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    po_converted_by = table.Column<string>(type: "text", nullable: true),
                    contact_person = table.Column<string>(type: "text", nullable: true),
                    designation = table.Column<string>(type: "text", nullable: true),
                    contact_email = table.Column<string>(type: "text", nullable: true),
                    contact_mobile = table.Column<string>(type: "text", nullable: true),
                    secondary_phone = table.Column<string>(type: "text", nullable: true),
                    contacts = table.Column<string>(type: "jsonb", nullable: false),
                    company_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by_name = table.Column<string>(type: "text", nullable: true),
                    created_by_email = table.Column<string>(type: "text", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_deals", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "guest_activities",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    guest_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    activity_type = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    title = table.Column<string>(type: "text", nullable: false),
                    description = table.Column<string>(type: "text", nullable: false),
                    activity_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<string>(type: "jsonb", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_guest_activities", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "guest_audit_logs",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    record_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    collection_name = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    action = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    changed_by = table.Column<string>(type: "jsonb", nullable: false),
                    changed_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    changes = table.Column<string>(type: "jsonb", nullable: false),
                    remarks = table.Column<string>(type: "text", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_guest_audit_logs", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "leads",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    legacy_id = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    account_no = table.Column<long>(type: "bigint", nullable: true),
                    account_number = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    account_name = table.Column<string>(type: "text", nullable: false),
                    customer_name = table.Column<string>(type: "text", nullable: true),
                    vertical_name = table.Column<string>(type: "text", nullable: true),
                    account_owner = table.Column<string>(type: "text", nullable: true),
                    account_owner_email = table.Column<string>(type: "text", nullable: true),
                    owner_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    account_category = table.Column<string>(type: "text", nullable: true),
                    account_source = table.Column<string>(type: "text", nullable: true),
                    industry_type = table.Column<string>(type: "text", nullable: true),
                    customer_type = table.Column<string>(type: "text", nullable: true),
                    state = table.Column<string>(type: "text", nullable: true),
                    city = table.Column<string>(type: "text", nullable: true),
                    pincode = table.Column<string>(type: "text", nullable: true),
                    address = table.Column<string>(type: "text", nullable: true),
                    remark = table.Column<string>(type: "text", nullable: true),
                    account_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    consultant_name = table.Column<string>(type: "text", nullable: true),
                    inquiry_ref_no = table.Column<string>(type: "text", nullable: true),
                    inquiry_ref_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    project_name = table.Column<string>(type: "text", nullable: true),
                    project_type = table.Column<string>(type: "text", nullable: true),
                    product_category = table.Column<string>(type: "text", nullable: true),
                    deal_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    deal_type = table.Column<string>(type: "text", nullable: true),
                    deal_owner = table.Column<string>(type: "text", nullable: true),
                    description = table.Column<string>(type: "text", nullable: true),
                    po_value = table.Column<double>(type: "double precision", nullable: false),
                    deal_value = table.Column<double>(type: "double precision", nullable: false),
                    pmc_name = table.Column<string>(type: "text", nullable: true),
                    expected_closure_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    probability = table.Column<double>(type: "double precision", nullable: false),
                    customer_ref_no = table.Column<string>(type: "text", nullable: true),
                    customer_ref_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    gstin = table.Column<string>(type: "text", nullable: true),
                    job_no = table.Column<string>(type: "text", nullable: true),
                    quotation_status = table.Column<string>(type: "text", nullable: true),
                    order_status = table.Column<string>(type: "text", nullable: true),
                    contact_person = table.Column<string>(type: "text", nullable: true),
                    designation = table.Column<string>(type: "text", nullable: true),
                    contact_email = table.Column<string>(type: "text", nullable: true),
                    contact_mobile = table.Column<string>(type: "text", nullable: true),
                    secondary_phone = table.Column<string>(type: "text", nullable: true),
                    contacts = table.Column<string>(type: "jsonb", nullable: false),
                    status = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    customer_priority = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    form_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false),
                    deleted_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    deleted_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    company_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by_name = table.Column<string>(type: "text", nullable: true),
                    created_by_email = table.Column<string>(type: "text", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_leads", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "lumos_appointments",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    sr_no = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    client_name = table.Column<string>(type: "text", nullable: false),
                    location = table.Column<string>(type: "text", nullable: false),
                    contact = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    reference = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    reference_name = table.Column<string>(type: "text", nullable: false),
                    internal_reference = table.Column<string>(type: "text", nullable: false),
                    requirements = table.Column<string>(type: "text", nullable: false),
                    appointment_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    appointment_time = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    remark = table.Column<string>(type: "text", nullable: false),
                    status = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    created_by_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by = table.Column<string>(type: "jsonb", nullable: false),
                    updated_by = table.Column<string>(type: "jsonb", nullable: true),
                    logactivity = table.Column<string>(type: "jsonb", nullable: false),
                    follow_ups = table.Column<string>(type: "jsonb", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lumos_appointments", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "lumos_event",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    relationship = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    guest_name = table.Column<string>(type: "text", nullable: false),
                    guest_phone = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    guest_email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    guest_company = table.Column<string>(type: "text", nullable: true),
                    event_date = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    rating = table.Column<double>(type: "double precision", nullable: false),
                    staff_rating = table.Column<double>(type: "double precision", nullable: false),
                    follow_up_required = table.Column<bool>(type: "boolean", nullable: false),
                    created_by_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: true),
                    created_by_email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    created_by_role = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: true),
                    @event = table.Column<string>(name: "event", type: "jsonb", nullable: false),
                    guest = table.Column<string>(type: "jsonb", nullable: false),
                    interests = table.Column<string>(type: "jsonb", nullable: false),
                    follow_up = table.Column<string>(type: "jsonb", nullable: false),
                    feedback = table.Column<string>(type: "jsonb", nullable: false),
                    created_by = table.Column<string>(type: "jsonb", nullable: false),
                    updated_by = table.Column<string>(type: "jsonb", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lumos_event", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "lumos_qr_codes",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    code_id = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    title = table.Column<string>(type: "text", nullable: false),
                    target_url = table.Column<string>(type: "text", nullable: false),
                    qr_data_url = table.Column<string>(type: "text", nullable: false),
                    format = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false),
                    created_by = table.Column<string>(type: "jsonb", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lumos_qr_codes", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "sessions",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    refresh_token = table.Column<string>(type: "text", nullable: false),
                    user_agent = table.Column<string>(type: "text", nullable: true),
                    is_valid = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_sessions", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "users",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    name = table.Column<string>(type: "text", nullable: false),
                    role = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    department = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    email = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    password = table.Column<string>(type: "text", nullable: false),
                    plain_password = table.Column<string>(type: "text", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    legacy_data = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_users", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "idx_appt_activities_appt_date",
                table: "appointment_activities",
                columns: new[] { "appointment_id", "activity_date" });

            migrationBuilder.CreateIndex(
                name: "idx_appt_audit_logs_rec_changed",
                table: "appointment_audit_logs",
                columns: new[] { "record_id", "changed_at" });

            migrationBuilder.CreateIndex(
                name: "idx_crm_activities_entity",
                table: "crm_activities",
                columns: new[] { "entity_type", "entity_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "idx_crm_quotations_entity",
                table: "crm_quotations",
                columns: new[] { "entity_type", "entity_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "ux_crm_quotations_number",
                table: "crm_quotations",
                column: "quotation_number",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_crm_reminders_entity_remind",
                table: "crm_reminders",
                columns: new[] { "entity_type", "entity_id", "remind_at" });

            migrationBuilder.CreateIndex(
                name: "idx_crm_reminders_status",
                table: "crm_reminders",
                column: "status");

            migrationBuilder.CreateIndex(
                name: "idx_deals_account_created",
                table: "deals",
                columns: new[] { "account_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "idx_deals_owner_created",
                table: "deals",
                columns: new[] { "owner_user_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "idx_deals_po_converted",
                table: "deals",
                column: "po_converted");

            migrationBuilder.CreateIndex(
                name: "idx_deals_status",
                table: "deals",
                column: "status");

            migrationBuilder.CreateIndex(
                name: "idx_guest_activities_guest_date",
                table: "guest_activities",
                columns: new[] { "guest_id", "activity_date" });

            migrationBuilder.CreateIndex(
                name: "idx_guest_audit_logs_rec_changed",
                table: "guest_audit_logs",
                columns: new[] { "record_id", "changed_at" });

            migrationBuilder.CreateIndex(
                name: "idx_leads_account_no",
                table: "leads",
                column: "account_no");

            migrationBuilder.CreateIndex(
                name: "idx_leads_deleted_created",
                table: "leads",
                columns: new[] { "is_deleted", "created_at" });

            migrationBuilder.CreateIndex(
                name: "idx_leads_owner_deleted",
                table: "leads",
                columns: new[] { "owner_user_id", "is_deleted", "created_at" });

            migrationBuilder.CreateIndex(
                name: "idx_leads_status",
                table: "leads",
                column: "status");

            migrationBuilder.CreateIndex(
                name: "gin_lumos_appointments_follow_ups",
                table: "lumos_appointments",
                column: "follow_ups")
                .Annotation("Npgsql:IndexMethod", "gin");

            migrationBuilder.CreateIndex(
                name: "idx_lumos_appointments_date_created",
                table: "lumos_appointments",
                columns: new[] { "appointment_date", "created_at" });

            migrationBuilder.CreateIndex(
                name: "idx_lumos_appointments_status_date",
                table: "lumos_appointments",
                columns: new[] { "status", "appointment_date" });

            migrationBuilder.CreateIndex(
                name: "ux_lumos_appointments_sr_no",
                table: "lumos_appointments",
                column: "sr_no",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "gin_lumos_event_interests",
                table: "lumos_event",
                column: "interests")
                .Annotation("Npgsql:IndexMethod", "gin");

            migrationBuilder.CreateIndex(
                name: "idx_lumos_event_created_at",
                table: "lumos_event",
                column: "created_at");

            migrationBuilder.CreateIndex(
                name: "idx_lumos_event_created_by_email",
                table: "lumos_event",
                column: "created_by_email");

            migrationBuilder.CreateIndex(
                name: "idx_lumos_event_created_by_user",
                table: "lumos_event",
                column: "created_by_user_id");

            migrationBuilder.CreateIndex(
                name: "idx_lumos_event_guest_phone",
                table: "lumos_event",
                column: "guest_phone");

            migrationBuilder.CreateIndex(
                name: "idx_lumos_event_relationship",
                table: "lumos_event",
                column: "relationship");

            migrationBuilder.CreateIndex(
                name: "ux_lumos_qr_codes_code_id",
                table: "lumos_qr_codes",
                column: "code_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_sessions_refresh_token",
                table: "sessions",
                column: "refresh_token");

            migrationBuilder.CreateIndex(
                name: "idx_sessions_user_id",
                table: "sessions",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "idx_users_role",
                table: "users",
                column: "role");

            migrationBuilder.CreateIndex(
                name: "ux_users_email",
                table: "users",
                column: "email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "appointment_activities");

            migrationBuilder.DropTable(
                name: "appointment_audit_logs");

            migrationBuilder.DropTable(
                name: "crm_activities");

            migrationBuilder.DropTable(
                name: "crm_quotations");

            migrationBuilder.DropTable(
                name: "crm_reminders");

            migrationBuilder.DropTable(
                name: "deals");

            migrationBuilder.DropTable(
                name: "guest_activities");

            migrationBuilder.DropTable(
                name: "guest_audit_logs");

            migrationBuilder.DropTable(
                name: "leads");

            migrationBuilder.DropTable(
                name: "lumos_appointments");

            migrationBuilder.DropTable(
                name: "lumos_event");

            migrationBuilder.DropTable(
                name: "lumos_qr_codes");

            migrationBuilder.DropTable(
                name: "sessions");

            migrationBuilder.DropTable(
                name: "users");

            migrationBuilder.DropSequence(
                name: "seq_appointments_sr_no");

            migrationBuilder.DropSequence(
                name: "seq_deals_number");

            migrationBuilder.DropSequence(
                name: "seq_leads_account_no");

            migrationBuilder.DropSequence(
                name: "seq_quotations_number");
        }
    }
}
