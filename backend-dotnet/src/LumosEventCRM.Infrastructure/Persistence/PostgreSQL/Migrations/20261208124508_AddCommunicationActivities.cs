using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Migrations
{
    /// <inheritdoc />
    public partial class AddCommunicationActivities : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "communication_activities",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    company_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    parent_activity_id = table.Column<Guid>(type: "uuid", nullable: true),
                    thread_owner_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    created_by_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    related_entity_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    related_entity_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    category = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    content = table.Column<string>(type: "text", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false)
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

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "communication_activities");
        }
    }
}
