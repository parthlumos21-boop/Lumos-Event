using Microsoft.AspNetCore.Mvc;

namespace LumosEventCRM.API.Controllers;

[ApiController]
public class HealthController : ControllerBase
{
    [HttpGet("/health")]
    public IActionResult GetHealth()
    {
        return Ok(new
        {
            status = "ok",
            service = "LumosEvent .NET 10 Backend",
            timestamp = DateTime.UtcNow
        });
    }
}
