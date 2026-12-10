using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Reports;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers.Reports;

[ApiController]
[Authorize]
[Route("api/reports")]
public class EmployeeReportsController : ControllerBase
{
    private readonly ICustomReportService _service;
    private readonly IReportExportService _export;
    private readonly ICustomReportChartService _chartService;

    public EmployeeReportsController(
        ICustomReportService service,
        IReportExportService export,
        ICustomReportChartService chartService)
    {
        _service = service;
        _export = export;
        _chartService = chartService;
    }

    [HttpGet("shared")]
    public async Task<IActionResult> Shared(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var items = user.IsAdmin
            ? await _service.ListAdminAsync(ct)
            : await _service.ListSharedForUserAsync(user.Id, ct);
        return Ok(new { success = true, items });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var item = await _service.GetAccessibleByIdAsync(id, user.Id, user.IsAdmin, ct);
        if (item == null) return NotFound(new { success = false, message = "Report not found." });
        return Ok(new { success = true, item });
    }

    [HttpGet("{id}/chart")]
    public async Task<IActionResult> GetChart(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var report = await _service.GetAccessibleByIdAsync(id, user.Id, user.IsAdmin, ct);
        if (report == null) return NotFound(new { success = false, message = "Report not found." });
        if (!report.ChartEnabled || report.ChartConfig == null)
            return Ok(new { success = true, data = (object?)null });

        var req = new ChartPreviewRequest(
            report.ModuleType,
            report.DateField,
            report.StartDate,
            report.EndDate,
            report.OwnerFilters,
            report.GroupFilters,
            report.ChartConfig);
        var (result, error) = await _chartService.GenerateChartAsync(user.Id, user.IsAdmin, req, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return Ok(new { success = true, data = result });
    }

    [HttpPost("{id}/run")]
    public async Task<IActionResult> Run(string id, [FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var (result, report, status) = await _service.RunSavedAsync(id, user.Id, user.IsAdmin, page, pageSize, null, ct);
        if (result == null) return StatusCode(status, new { success = false, message = "Report not found." });
        return Ok(new { success = true, report, data = result });
    }

    [HttpPost("{id}/export")]
    public async Task<IActionResult> Export(string id, [FromQuery] string format = "pdf", CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        var fmt = (format ?? "pdf").Trim().ToLowerInvariant();
        var (result, report, status) = await _service.RunSavedAsync(id, user.Id, user.IsAdmin, 1, 5000, fmt, ct);
        if (result == null || report == null) return StatusCode(status, new { success = false, message = "Report not found." });

        var safeName = string.Concat(report.ReportName.Where(c => char.IsLetterOrDigit(c) || c == '-' || c == '_'));
        if (string.IsNullOrWhiteSpace(safeName)) safeName = "CustomReport";

        if (fmt == "excel" || fmt == "xlsx")
        {
            var bytes = _export.GenerateExcel(report, result, user.Name ?? "User");
            return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"{safeName}.xlsx");
        }

        var pdfBytes = _export.GeneratePdf(report, result, user.Name ?? "User");
        return File(pdfBytes, "application/pdf", $"{safeName}.pdf");
    }
}
