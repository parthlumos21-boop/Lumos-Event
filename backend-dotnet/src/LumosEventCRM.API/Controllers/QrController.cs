using System.Text.Json;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using LumosEventCRM.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.API.Controllers;

public record SyncQrRequest(string? TargetUrl);

[ApiController]
[Route("api/qr")]
public class QrController : ControllerBase
{
    private const string DefaultCodeId = "lumos_public_event_form";
    private readonly AppDbContext _db;
    private readonly IQrCodeGeneratorService _qrGenerator;

    public QrController(AppDbContext db, IQrCodeGeneratorService qrGenerator)
    {
        _db = db;
        _qrGenerator = qrGenerator;
    }

    [HttpGet("permanent")]
    [AllowAnonymous]
    public async Task<IActionResult> GetPermanent(CancellationToken ct)
    {
        var qrRecord = await _db.QRCodes.AsNoTracking().FirstOrDefaultAsync(q => q.CodeId == DefaultCodeId, ct);
        if (qrRecord is null)
        {
            var origin = Request.Headers.Origin.ToString();
            var baseUrl = string.IsNullOrWhiteSpace(origin) ? "http://localhost:6001" : origin.TrimEnd('/');
            var targetUrl = $"{baseUrl}/form";
            var qrDataUrl = _qrGenerator.GeneratePngDataUrl(targetUrl);
            var now = DateTime.UtcNow;

            qrRecord = new PgQRCode
            {
                Id = ObjectId.GenerateNewId().ToString(),
                CodeId = DefaultCodeId,
                Title = "Lumos Event Public Registration Form",
                TargetUrl = targetUrl,
                QrDataUrl = qrDataUrl,
                Format = "PNG",
                Status = "active",
                MetadataJson = JsonSerializer.Serialize(new QRCodeMetadata()),
                CreatedByJson = JsonSerializer.Serialize(new QRCodeCreatedBy { Role = "system", Email = "system@lumossolution.com" }),
                CreatedAt = now,
                UpdatedAt = now
            };
            _db.QRCodes.Add(qrRecord);
            await _db.SaveChangesAsync(ct);
        }

        return Ok(new { success = true, qr = MapQr(qrRecord) });
    }

    [HttpPost("permanent/sync")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> SyncPermanent([FromBody] SyncQrRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.TargetUrl))
            return BadRequest(new { success = false, message = "Target URL is required for sync." });

        var cleanUrl = req.TargetUrl.Trim();
        var qrDataUrl = _qrGenerator.GeneratePngDataUrl(cleanUrl);
        var now = DateTime.UtcNow;

        var existing = await _db.QRCodes.FirstOrDefaultAsync(q => q.CodeId == DefaultCodeId, ct);
        if (existing is null)
        {
            existing = new PgQRCode
            {
                Id = ObjectId.GenerateNewId().ToString(),
                CodeId = DefaultCodeId,
                Title = "Lumos Event Public Registration Form",
                TargetUrl = cleanUrl,
                QrDataUrl = qrDataUrl,
                Format = "PNG",
                Status = "active",
                MetadataJson = JsonSerializer.Serialize(new QRCodeMetadata()),
                CreatedByJson = JsonSerializer.Serialize(new QRCodeCreatedBy { Role = "admin", Email = "admin@lumossolution.com" }),
                CreatedAt = now,
                UpdatedAt = now
            };
            _db.QRCodes.Add(existing);
        }
        else
        {
            existing.TargetUrl = cleanUrl;
            existing.QrDataUrl = qrDataUrl;
            existing.Format = "PNG";
            existing.Status = "active";
            existing.UpdatedAt = now;
        }

        await _db.SaveChangesAsync(ct);
        return Ok(new { success = true, qr = MapQr(existing) });
    }

    private static object MapQr(PgQRCode q) => new
    {
        id = q.Id,
        codeId = q.CodeId,
        title = q.Title,
        targetUrl = q.TargetUrl,
        qrDataUrl = q.QrDataUrl,
        format = q.Format,
        status = q.Status,
        metadata = JsonSerializer.Deserialize<QRCodeMetadata>(q.MetadataJson),
        createdBy = JsonSerializer.Deserialize<QRCodeCreatedBy>(q.CreatedByJson),
        createdAt = q.CreatedAt,
        updatedAt = q.UpdatedAt
    };
}
