using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Migrations
{
    /// <inheritdoc />
    public partial class AddReportCharts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "chart_config",
                table: "crm_custom_reports",
                type: "jsonb",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "chart_enabled",
                table: "crm_custom_reports",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "chart_config",
                table: "crm_custom_reports");

            migrationBuilder.DropColumn(
                name: "chart_enabled",
                table: "crm_custom_reports");
        }
    }
}
