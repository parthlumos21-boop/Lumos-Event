using LumosEventCRM.API.Security;
using LumosEventCRM.Infrastructure.Services.Graphs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers.Graphs;

[ApiController]
[Authorize]
[Route("api/graphs")]
public class GraphsController : ControllerBase
{
    private readonly IGraphService _service;
    private readonly IGraphQueryService _queryService;
    private readonly IGraphDashboardService _dashboardService;

    public GraphsController(IGraphService service, IGraphQueryService queryService, IGraphDashboardService dashboardService)
    {
        _service = service;
        _queryService = queryService;
        _dashboardService = dashboardService;
    }

    [HttpGet("data-sources")]
    public IActionResult DataSources() =>
        Ok(new { success = true, items = GraphDataSourceRegistry.GetDataSources() });

    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        return Ok(new { success = true, items = await _service.ListAsync(user.Id, user.IsAdmin, ct) });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var item = await _service.GetByIdAsync(id, user.Id, user.IsAdmin, ct);
        if (item == null) return NotFound(new { success = false, message = "Graph not found." });
        return Ok(new { success = true, item });
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] SaveGraphRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var (item, error) = await _service.CreateAsync(user.Id, user.Name, user.IsAdmin, req, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return StatusCode(201, new { success = true, item });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(string id, [FromBody] SaveGraphRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var (item, error, status) = await _service.UpdateAsync(id, user.Id, user.IsAdmin, req, ct);
        if (error != null) return StatusCode(status, new { success = false, message = error });
        return Ok(new { success = true, item });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var (ok, status) = await _service.DeleteAsync(id, user.Id, user.IsAdmin, ct);
        if (!ok) return StatusCode(status, new { success = false, message = "Unable to delete graph." });
        return Ok(new { success = true });
    }

    [HttpPost("preview")]
    public async Task<IActionResult> Preview([FromBody] GraphPreviewRequest req, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var (result, error) = await _queryService.ExecuteAsync(user.Id, user.IsAdmin, req, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return Ok(new { success = true, data = result });
    }

    [HttpGet("{id}/data")]
    public async Task<IActionResult> GetData(string id, CancellationToken ct)
    {
        var user = User.ToCurrentUser();
        var graph = await _service.GetByIdAsync(id, user.Id, user.IsAdmin, ct);
        if (graph == null && !user.IsAdmin)
        {
            var assigned = await _dashboardService.GetEmployeeLayoutAsync(user.Id, false, ct);
            if (assigned.Any(a => a.GraphId == id))
                graph = await _service.GetByIdAsync(id, user.Id, true, ct);
        }
        if (graph == null) return NotFound(new { success = false, message = "Graph not found." });

        var req = new GraphPreviewRequest(graph.DataSource, graph.ChartType, graph.Config, graph.Filters);
        var (result, error) = await _queryService.ExecuteAsync(user.Id, user.IsAdmin, req, ct);
        if (error != null) return BadRequest(new { success = false, message = error });
        return Ok(new { success = true, graph, data = result });
    }
}
