using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Migrations
{
    /// <inheritdoc />
    public partial class AddCustomReports : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "crm_custom_report_audits",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    report_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    action = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    changed_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    previous_data = table.Column<string>(type: "jsonb", nullable: true),
                    new_data = table.Column<string>(type: "jsonb", nullable: true),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_custom_report_audits", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "crm_custom_report_runs",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    report_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    executed_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    executed_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    execution_status = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    total_records = table.Column<int>(type: "integer", nullable: false),
                    execution_time_ms = table.Column<long>(type: "bigint", nullable: false),
                    export_type = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_custom_report_runs", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "crm_custom_reports",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    report_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    description = table.Column<string>(type: "text", nullable: true),
                    module_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    date_field = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    start_date = table.Column<DateOnly>(type: "date", nullable: true),
                    end_date = table.Column<DateOnly>(type: "date", nullable: true),
                    column_selection_mode = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    selected_columns = table.Column<string>(type: "jsonb", nullable: false),
                    owner_filters = table.Column<string>(type: "jsonb", nullable: false),
                    group_filters = table.Column<string>(type: "jsonb", nullable: false),
                    visibility_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    created_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    created_by_name = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_custom_reports", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "crm_custom_report_shares",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    report_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    share_type = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    shared_with_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    shared_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_custom_report_shares", x => x.id);
                    table.ForeignKey(
                        name: "FK_crm_custom_report_shares_crm_custom_reports_report_id",
                        column: x => x.report_id,
                        principalTable: "crm_custom_reports",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_crm_custom_report_audits_report_id_created_at",
                table: "crm_custom_report_audits",
                columns: new[] { "report_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "IX_crm_custom_report_runs_report_id_executed_at",
                table: "crm_custom_report_runs",
                columns: new[] { "report_id", "executed_at" });

            migrationBuilder.CreateIndex(
                name: "IX_crm_custom_report_shares_report_id_share_type_shared_with_id",
                table: "crm_custom_report_shares",
                columns: new[] { "report_id", "share_type", "shared_with_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_crm_custom_report_shares_share_type_shared_with_id",
                table: "crm_custom_report_shares",
                columns: new[] { "share_type", "shared_with_id" });

            migrationBuilder.CreateIndex(
                name: "IX_crm_custom_reports_created_by",
                table: "crm_custom_reports",
                column: "created_by");

            migrationBuilder.CreateIndex(
                name: "IX_crm_custom_reports_is_active_module_type",
                table: "crm_custom_reports",
                columns: new[] { "is_active", "module_type" });

            migrationBuilder.CreateIndex(
                name: "IX_crm_custom_reports_visibility_type",
                table: "crm_custom_reports",
                column: "visibility_type");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "crm_custom_report_audits");

            migrationBuilder.DropTable(
                name: "crm_custom_report_runs");

            migrationBuilder.DropTable(
                name: "crm_custom_report_shares");

            migrationBuilder.DropTable(
                name: "crm_custom_reports");

            migrationBuilder.CreateTable(
                name: "communication_activities",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    category = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    company_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    content = table.Column<string>(type: "text", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    created_by_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false),
                    parent_activity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    related_entity_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    related_entity_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    thread_owner_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_communication_activities", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_communication_activities_category_created_at",
                table: "communication_activities",
                columns: new[] { "category", "created_at" });

            migrationBuilder.CreateIndex(
                name: "IX_communication_activities_company_id_created_at",
                table: "communication_activities",
                columns: new[] { "company_id", "created_at" });

            migrationBuilder.CreateIndex(
                name: "IX_communication_activities_company_id_thread_owner_user_id",
                table: "communication_activities",
                columns: new[] { "company_id", "thread_owner_user_id" });

            migrationBuilder.CreateIndex(
                name: "IX_communication_activities_parent_activity_id",
                table: "communication_activities",
                column: "parent_activity_id");

            migrationBuilder.CreateIndex(
                name: "IX_communication_activities_related_entity_type_related_entity~",
                table: "communication_activities",
                columns: new[] { "related_entity_type", "related_entity_id" });
        }
    }
}
