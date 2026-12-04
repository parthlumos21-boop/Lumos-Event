using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public record QuotationAttachmentDto(
    string Id,
    string QuotationId,
    string? RevisionId,
    string FileName,
    string ContentType,
    long FileSize,
    string? UploadedBy,
    string? UploadedByName,
    DateTime CreatedAt
);

public interface IQuotationAttachmentService
{
    Task<IReadOnlyList<QuotationAttachmentDto>> ListAsync(string quotationId, string? revisionId, CancellationToken ct = default);
    Task<QuotationAttachmentDto> UploadAsync(
        string quotationId,
        string? revisionId,
        string fileName,
        string contentType,
        long fileSize,
        Stream content,
        string rootPath,
        string actorId,
        string actorName,
        CancellationToken ct = default);
    Task<bool> DeleteAsync(string quotationId, string attachmentId, string actorId, bool isAdmin, CancellationToken ct = default);
}

public class QuotationAttachmentService : IQuotationAttachmentService
{
    private const long MaxFileSizeBytes = 10 * 1024 * 1024; // 10 MB

    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".pdf", ".png", ".jpg", ".jpeg", ".xlsx", ".xls", ".docx", ".doc", ".csv"
    };

    private static readonly HashSet<string> AllowedMimeTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        "application/pdf",
        "image/png",
        "image/jpeg",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/msword",
        "text/csv",
        "application/octet-stream"
    };

    private readonly AppDbContext _db;

    public QuotationAttachmentService(AppDbContext db) => _db = db;

    public async Task<IReadOnlyList<QuotationAttachmentDto>> ListAsync(
        string quotationId,
        string? revisionId,
        CancellationToken ct = default)
    {
        var q = _db.QuotationAttachments.AsNoTracking()
            .Where(x => x.QuotationId == quotationId);

        if (!string.IsNullOrWhiteSpace(revisionId))
            q = q.Where(x => x.RevisionId == revisionId);

        return await q
            .OrderByDescending(x => x.CreatedAt)
            .Select(x => new QuotationAttachmentDto(
                x.Id,
                x.QuotationId,
                x.RevisionId,
                x.FileName,
                x.ContentType,
                x.FileSize,
                x.UploadedBy,
                x.UploadedByName,
                x.CreatedAt))
            .ToListAsync(ct);
    }

    public async Task<QuotationAttachmentDto> UploadAsync(
        string quotationId,
        string? revisionId,
        string fileName,
        string contentType,
        long fileSize,
        Stream content,
        string rootPath,
        string actorId,
        string actorName,
        CancellationToken ct = default)
    {
        if (fileSize <= 0 || fileSize > MaxFileSizeBytes)
            throw new InvalidOperationException("File size must be between 1 byte and 10 MB.");

        var safeName = Path.GetFileName(fileName);
        var ext = Path.GetExtension(safeName);
        if (string.IsNullOrWhiteSpace(ext) || !AllowedExtensions.Contains(ext))
            throw new InvalidOperationException($"File extension '{ext}' is not supported.");

        var cleanMime = string.IsNullOrWhiteSpace(contentType) ? "application/octet-stream" : contentType.Trim();
        if (!AllowedMimeTypes.Contains(cleanMime))
            throw new InvalidOperationException($"Content type '{cleanMime}' is not supported.");

        var quoteExists = await _db.CrmQuotations.AsNoTracking().AnyAsync(x => x.Id == quotationId, ct);
        if (!quoteExists)
            throw new KeyNotFoundException("Quotation not found.");

        var attachmentId = ObjectId.GenerateNewId().ToString();
        var dir = Path.Combine(rootPath, "App_Data", "quotation-attachments", quotationId);
        Directory.CreateDirectory(dir);
        var storedFileName = $"{attachmentId}{ext}";
        var fullPath = Path.Combine(dir, storedFileName);

        await using (var fs = new FileStream(fullPath, FileMode.CreateNew, FileAccess.Write, FileShare.None))
        {
            await content.CopyToAsync(fs, ct);
        }

        var entity = new PgQuotationAttachment
        {
            Id = attachmentId,
            QuotationId = quotationId,
            RevisionId = string.IsNullOrWhiteSpace(revisionId) ? null : revisionId.Trim(),
            FileName = safeName,
            ContentType = cleanMime,
            FileSize = fileSize,
            StoragePath = fullPath,
            UploadedBy = actorId,
            UploadedByName = actorName,
            CreatedAt = DateTime.UtcNow
        };

        _db.QuotationAttachments.Add(entity);
        await _db.SaveChangesAsync(ct);

        return new QuotationAttachmentDto(
            entity.Id,
            entity.QuotationId,
            entity.RevisionId,
            entity.FileName,
            entity.ContentType,
            entity.FileSize,
            entity.UploadedBy,
            entity.UploadedByName,
            entity.CreatedAt);
    }

    public async Task<bool> DeleteAsync(
        string quotationId,
        string attachmentId,
        string actorId,
        bool isAdmin,
        CancellationToken ct = default)
    {
        var entity = await _db.QuotationAttachments
            .FirstOrDefaultAsync(x => x.Id == attachmentId && x.QuotationId == quotationId, ct);
        if (entity is null) return false;

        if (!isAdmin && entity.UploadedBy != actorId)
            throw new UnauthorizedAccessException("You can only delete attachments you uploaded.");

        _db.QuotationAttachments.Remove(entity);
        await _db.SaveChangesAsync(ct);

        if (!string.IsNullOrWhiteSpace(entity.StoragePath) && File.Exists(entity.StoragePath))
        {
            try { File.Delete(entity.StoragePath); } catch { /* ignore physical cleanup failure */ }
        }

        return true;
    }
}
