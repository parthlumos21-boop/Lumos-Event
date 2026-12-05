using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Migrations
{
    /// <inheritdoc />
    public partial class AddUserTableViews : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "user_table_views",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    module_key = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    view_scope = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    view_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    column_config = table.Column<string>(type: "jsonb", nullable: false),
                    is_default = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_user_table_views", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "idx_user_table_views_owner_module",
                table: "user_table_views",
                columns: new[] { "user_id", "module_key", "view_scope" });

            migrationBuilder.CreateIndex(
                name: "uq_user_table_views_default",
                table: "user_table_views",
                columns: new[] { "user_id", "module_key", "view_scope" },
                unique: true,
                filter: "is_default = TRUE");

            migrationBuilder.CreateIndex(
                name: "uq_user_table_views_name",
                table: "user_table_views",
                columns: new[] { "user_id", "module_key", "view_scope", "view_name" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "user_table_views");
        }
    }
}
