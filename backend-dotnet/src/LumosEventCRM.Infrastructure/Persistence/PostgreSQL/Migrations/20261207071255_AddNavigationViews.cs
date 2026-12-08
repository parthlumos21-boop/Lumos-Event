using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Migrations
{
    /// <inheritdoc />
    public partial class AddNavigationViews : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "navigation_views",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    tab_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    icon = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    module_key = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    page_key = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    route_path = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    display_position = table.Column<int>(type: "integer", nullable: false),
                    is_default = table.Column<bool>(type: "boolean", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    created_by_name = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    created_by_email = table.Column<string>(type: "character varying(255)", maxLength: 255, nullable: false),
                    updated_by = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_navigation_views", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "navigation_view_roles",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    navigation_view_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    role_name = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_navigation_view_roles", x => x.id);
                    table.ForeignKey(
                        name: "FK_navigation_view_roles_navigation_views_navigation_view_id",
                        column: x => x.navigation_view_id,
                        principalTable: "navigation_views",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "idx_navigation_view_roles_role_view",
                table: "navigation_view_roles",
                columns: new[] { "role_name", "navigation_view_id" });

            migrationBuilder.CreateIndex(
                name: "uq_navigation_view_roles_view_role",
                table: "navigation_view_roles",
                columns: new[] { "navigation_view_id", "role_name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "idx_navigation_views_active",
                table: "navigation_views",
                column: "is_active");

            migrationBuilder.CreateIndex(
                name: "idx_navigation_views_position",
                table: "navigation_views",
                column: "display_position");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "navigation_view_roles");

            migrationBuilder.DropTable(
                name: "navigation_views");
        }
    }
}
