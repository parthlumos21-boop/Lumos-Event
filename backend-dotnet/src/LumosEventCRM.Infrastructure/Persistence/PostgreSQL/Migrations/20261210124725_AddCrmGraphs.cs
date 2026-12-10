using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Migrations
{
    /// <inheritdoc />
    public partial class AddCrmGraphs : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "crm_graph_dashboard",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    graph_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    card_size = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_graph_dashboard", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "crm_graphs",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    description = table.Column<string>(type: "text", nullable: true),
                    data_source = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    chart_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    config_json = table.Column<string>(type: "jsonb", nullable: false),
                    filters_json = table.Column<string>(type: "jsonb", nullable: false),
                    visibility_type = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    created_by_user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    created_by_name = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    updated_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_graphs", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "crm_graph_permissions",
                columns: table => new
                {
                    id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    graph_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    user_id = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    can_edit = table.Column<bool>(type: "boolean", nullable: false),
                    created_at = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_crm_graph_permissions", x => x.id);
                    table.ForeignKey(
                        name: "FK_crm_graph_permissions_crm_graphs_graph_id",
                        column: x => x.graph_id,
                        principalTable: "crm_graphs",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_crm_graph_dashboard_user_id_graph_id",
                table: "crm_graph_dashboard",
                columns: new[] { "user_id", "graph_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_crm_graph_permissions_graph_id_user_id",
                table: "crm_graph_permissions",
                columns: new[] { "graph_id", "user_id" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_crm_graphs_created_by_user_id",
                table: "crm_graphs",
                column: "created_by_user_id");

            migrationBuilder.CreateIndex(
                name: "IX_crm_graphs_is_active_data_source",
                table: "crm_graphs",
                columns: new[] { "is_active", "data_source" });

            migrationBuilder.CreateIndex(
                name: "IX_crm_graphs_visibility_type",
                table: "crm_graphs",
                column: "visibility_type");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "crm_graph_dashboard");

            migrationBuilder.DropTable(
                name: "crm_graph_permissions");

            migrationBuilder.DropTable(
                name: "crm_graphs");
        }
    }
}
