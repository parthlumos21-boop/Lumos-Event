using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Reports;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers.Reports;

[ApiController]
[Authorize]
[Route("api/admin/reports")]
public class AdminCustomReportsController : ControllerBase
{
    private readonly ICustomReportService _service;
    private readonly IReportExportService _export;
    private readonly ICustomReportChartService _chartService;

    public AdminCustomReportsController(
        ICustomReportService service,
        IReportExportService export,
        ICustomReportChartService chartService)
    {
        _service = service;
        _export = export;
        _chartService = chartService;
    }

    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var items = await _service.ListAdminAsync(ct);
        return Ok(new { success = true, items });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var item = await _service.GetAccessibleByIdAsync(id, user.Id, true, ct);
        if (item == null) return NotFound(new { success = false, message = "Report not found." });
        return Ok(new { success = true, item });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SaveReportRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var (item, error) = await _service.CreateAsync(user.Id, user.Name, req, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return StatusCode(201, new { success = true, item });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] SaveReportRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var (item, error, status) = await _service.UpdateAsync(id, user.Id, req, ct);
        if (error != null) return StatusCode(status, new { success = false, message = error });
        return Ok(new { success = true, item });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var ok = await _service.DeleteAsync(id, user.Id, ct);
        if (!ok) return NotFound(new { success = false, message = "Report not found." });
        return Ok(new { success = true });
    }

    [HttpPost("preview")]
    public async Task<IActionResult> Preview([FromBody] ReportPreviewRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var result = await _service.PreviewAsync(user.Id, true, req, ct);
        return Ok(new { success = true, data = result });
    }

    [HttpPost("chart-preview")]
    public async Task<IActionResult> ChartPreview([FromBody] ChartPreviewRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var (result, error) = await _chartService.GenerateChartAsync(user.Id, true, req, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return Ok(new { success = true, data = result });
    }

    [HttpGet("{id}/chart")]
    public async Task<IActionResult> GetChart(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var report = await _service.GetAccessibleByIdAsync(id, user.Id, true, ct);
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
        var (result, error) = await _chartService.GenerateChartAsync(user.Id, true, req, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return Ok(new { success = true, data = result });
    }

    [HttpPost("{id}/run")]
    public async Task<IActionResult> Run(string id, [FromQuery] int page = 1, [FromQuery] int pageSize = 25, CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var (result, report, status) = await _service.RunSavedAsync(id, user.Id, true, page, pageSize, null, ct);
        if (result == null) return StatusCode(status, new { success = false, message = "Report not found." });
        return Ok(new { success = true, report, data = result });
    }

    [HttpPost("{id}/export")]
    public async Task<IActionResult> Export(string id, [FromQuery] string format = "pdf", CancellationToken ct = default)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        var fmt = (format ?? "pdf").Trim().ToLowerInvariant();
        var (result, report, status) = await _service.RunSavedAsync(id, user.Id, true, 1, 5000, fmt, ct);
        if (result == null || report == null) return StatusCode(status, new { success = false, message = "Report not found." });

        var safeName = string.Concat(report.ReportName.Where(c => char.IsLetterOrDigit(c) || c == '-' || c == '_'));
        if (string.IsNullOrWhiteSpace(safeName)) safeName = "CustomReport";

        if (fmt == "excel" || fmt == "xlsx")
        {
            var bytes = _export.GenerateExcel(report, result, user.Name ?? "Administrator");
            return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"{safeName}.xlsx");
        }

        var pdfBytes = _export.GeneratePdf(report, result, user.Name ?? "Administrator");
        return File(pdfBytes, "application/pdf", $"{safeName}.pdf");
    }

    [HttpGet("owners")]
    public async Task<IActionResult> Owners(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        return Ok(new { success = true, items = await _service.GetOwnersAsync(ct) });
    }

    [HttpGet("groups")]
    public async Task<IActionResult> Groups(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        return Ok(new { success = true, items = await _service.GetGroupsAsync(ct) });
    }

    [HttpGet("columns/{module}")]
    public IActionResult Columns(string module)
    {
        var user = User.ToCurrentUser();
        if (!user.IsAdmin) return Forbid();
        return Ok(new { success = true, items = ReportColumnRegistry.GetColumns(module) });
    }
}
