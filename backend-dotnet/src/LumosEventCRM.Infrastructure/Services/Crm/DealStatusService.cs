using LumosEventCRM.Application.DTOs.Crm;
using LumosEventCRM.Domain.Constants;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Crm;

public interface IDealStatusService
{
    Task<PgDeal> UpdateInlineStatusAsync(string dealId, InlineDealStatusRequest req, ReassignmentActorContext actor, CancellationToken ct);
    Task<PgDeal> ChangeStatusAsync(string dealId, ChangeDealStatusRequest req, ReassignmentActorContext actor, CancellationToken ct);
    Task<PgDeal> UpdatePoValueAsync(string dealId, UpdateDealPoValueRequest req, ReassignmentActorContext actor, CancellationToken ct);
}

/// <summary>
/// Manages Deal status transitions exclusively against PostgreSQL deals, deal_status_history,
/// and crm_activities (EntityType = "deal") without modifying the leads table.
/// </summary>
public sealed class DealStatusService : IDealStatusService
{
    private readonly AppDbContext _db;

    public DealStatusService(AppDbContext db) => _db = db;

    public async Task<PgDeal> UpdateInlineStatusAsync(
        string dealId,
        InlineDealStatusRequest req,
        ReassignmentActorContext actor,
        CancellationToken ct)
    {
        if (!DealStatusConstants.IsValid(req.Status))
            throw new ReassignmentValidationException("Invalid deal status.");

        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == dealId && !x.IsDeleted, ct)
            ?? throw new ReassignmentNotFoundException("Deal not found.");

        if (!HasAccess(entity, actor))
            throw new ReassignmentForbiddenException("You do not have permission to update this deal status.");

        var oldStatus = entity.Status;
        var newStatus = DealStatusConstants.Normalize(req.Status);
        var now = DateTime.UtcNow;

        entity.Status = newStatus;
        entity.StatusDate = now;
        entity.UpdatedAt = now;

        _db.CrmActivities.Add(new PgCrmActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = "deal",
            EntityId = entity.Id,
            Tab = "system",
            Title = "Inline Status Update",
            Notes = $"Status changed from {oldStatus} to {newStatus}",
            CreatedBy = actor.UserId,
            CreatedByName = actor.Name,
            CreatedByEmail = actor.Email,
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);
        return entity;
    }

    public async Task<PgDeal> ChangeStatusAsync(
        string dealId,
        ChangeDealStatusRequest req,
        ReassignmentActorContext actor,
        CancellationToken ct)
    {
        if (!DealStatusConstants.IsValid(req.Status))
            throw new ReassignmentValidationException("Invalid deal status.");

        var newStatus = DealStatusConstants.Normalize(req.Status);
        var statusNote = string.IsNullOrWhiteSpace(req.StatusNote) ? req.Note?.Trim() : req.StatusNote.Trim();
        var reasonForLost = string.IsNullOrWhiteSpace(req.ReasonForLost) ? null : req.ReasonForLost.Trim();

        if (newStatus == "not_quoted" && string.IsNullOrWhiteSpace(statusNote))
            throw new ReassignmentValidationException("Status Note is mandatory when status is Not Quoted.");

        if (newStatus == "rejected" && string.IsNullOrWhiteSpace(reasonForLost))
            throw new ReassignmentValidationException("Reason For Lost is required when status is Rejected.");

        if (newStatus == "convert_to_po" && (!req.PoValue.HasValue || req.PoValue.Value <= 0))
            throw new ReassignmentValidationException("PO Value must be greater than zero when converting to PO.");

        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == dealId && !x.IsDeleted, ct)
            ?? throw new ReassignmentNotFoundException("Deal not found.");

        if (!HasAccess(entity, actor))
            throw new ReassignmentForbiddenException("You do not have permission to change this deal status.");

        var oldStatus = entity.Status;
        var now = DateTime.UtcNow;

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        entity.Status = newStatus;
        entity.StatusDate = now;
        entity.UpdatedAt = now;

        if (!string.IsNullOrWhiteSpace(statusNote))
            entity.Description = string.IsNullOrWhiteSpace(entity.Description) ? statusNote : entity.Description;

        if (newStatus == "rejected")
        {
            entity.ReasonForLost = reasonForLost;
            entity.LostDate = now;
        }
        else if (newStatus == "convert_to_po")
        {
            var poVal = req.PoValue!.Value;
            entity.PoValue = poVal;
            if (entity.DealValue <= 0) entity.DealValue = poVal;
            if (!string.IsNullOrWhiteSpace(req.OrderReceivedStatus)) entity.OrderStatus = req.OrderReceivedStatus.Trim();
            if (!string.IsNullOrWhiteSpace(req.QuotationGivenStatus)) entity.QuotationStatus = req.QuotationGivenStatus.Trim();
            if (!string.IsNullOrWhiteSpace(req.Gstin)) entity.Gstin = req.Gstin.Trim();
            if (!string.IsNullOrWhiteSpace(req.JobNo)) entity.JobNo = req.JobNo.Trim();
            entity.WonDate = now;
            entity.PoConverted = true;
            entity.PoDate ??= now;
            entity.PoConvertedAt ??= now;
            entity.PoConvertedBy ??= actor.Name;
        }

        _db.DealStatusHistories.Add(new PgDealStatusHistory
        {
            DealId = entity.Id,
            OldStatus = oldStatus,
            NewStatus = newStatus,
            Remarks = statusNote,
            ReasonForLost = reasonForLost,
            PoValue = newStatus == "convert_to_po" ? req.PoValue : null,
            ChangedBy = actor.UserId,
            ChangedAt = now
        });

        _db.CrmActivities.Add(new PgCrmActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = "deal",
            EntityId = entity.Id,
            Tab = "system",
            Title = newStatus == "convert_to_po"
                ? "PO Conversion"
                : newStatus == "rejected"
                    ? "Lost Outcome"
                    : "Explicit Change Status",
            Notes = $"Status changed from {oldStatus} to {newStatus}" +
                    (string.IsNullOrWhiteSpace(reasonForLost) ? "" : $" | Reason: {reasonForLost}") +
                    (string.IsNullOrWhiteSpace(statusNote) ? "" : $" | Note: {statusNote}"),
            CreatedBy = actor.UserId,
            CreatedByName = actor.Name,
            CreatedByEmail = actor.Email,
            CreatedAt = now,
            UpdatedAt = now
        });

        await _db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return entity;
    }

    public async Task<PgDeal> UpdatePoValueAsync(
        string dealId,
        UpdateDealPoValueRequest req,
        ReassignmentActorContext actor,
        CancellationToken ct)
    {
        if (req.PoValue <= 0)
            throw new ReassignmentValidationException("PO Value must be greater than zero.");

        var entity = await _db.Deals.FirstOrDefaultAsync(x => x.Id == dealId && !x.IsDeleted, ct)
            ?? throw new ReassignmentNotFoundException("Deal not found.");

        if (!HasAccess(entity, actor))
            throw new ReassignmentForbiddenException("You do not have permission to update PO Value.");

        entity.PoValue = req.PoValue;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return entity;
    }

    private static bool HasAccess(PgDeal entity, ReassignmentActorContext actor)
        => actor.IsAdmin ||
           entity.OwnerUserId == actor.UserId ||
           entity.CreatedBy == actor.UserId ||
           (actor.OwnerCode > 0 && entity.OwnerCode == actor.OwnerCode);
}
