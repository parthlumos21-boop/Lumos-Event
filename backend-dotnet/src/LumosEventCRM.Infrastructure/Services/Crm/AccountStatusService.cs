using LumosEventCRM.Application.DTOs.Crm;
using LumosEventCRM.Domain.Constants;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;

namespace LumosEventCRM.Infrastructure.Services.Crm;

public interface IAccountStatusService
{
    Task<PgLeadAccount> UpdateInlineStatusAsync(string accountId, InlineAccountStatusRequest req, ReassignmentActorContext actor, CancellationToken ct);
    Task<PgLeadAccount> ChangeStatusAsync(string accountId, ChangeAccountStatusRequest req, ReassignmentActorContext actor, CancellationToken ct);
    Task<PgLeadAccount> UpdatePoValueAsync(string accountId, UpdateAccountPoValueRequest req, ReassignmentActorContext actor, CancellationToken ct);
}

public sealed class AccountStatusService : IAccountStatusService
{
    private readonly AppDbContext _db;

    public AccountStatusService(AppDbContext db) => _db = db;

    public async Task<PgLeadAccount> UpdateInlineStatusAsync(
        string accountId,
        InlineAccountStatusRequest req,
        ReassignmentActorContext actor,
        CancellationToken ct)
    {
        if (!AccountStatusConstants.IsValid(req.Status))
            throw new ReassignmentValidationException("Invalid account status.");

        var entity = await _db.Leads.FirstOrDefaultAsync(x => x.Id == accountId && !x.IsDeleted, ct)
            ?? throw new ReassignmentNotFoundException("Account not found.");

        if (!actor.IsAdmin &&
            entity.OwnerUserId != actor.UserId &&
            entity.CreatedBy != actor.UserId &&
            (actor.OwnerCode <= 0 || entity.OwnerCode != actor.OwnerCode))
        {
            throw new ReassignmentForbiddenException("You do not have permission to update this account status.");
        }

        var now = DateTime.UtcNow;
        entity.Status = AccountStatusConstants.Normalize(req.Status);
        entity.StatusDate = now;
        entity.UpdatedAt = now;

        await _db.SaveChangesAsync(ct);
        return entity;
    }

    public async Task<PgLeadAccount> ChangeStatusAsync(
        string accountId,
        ChangeAccountStatusRequest req,
        ReassignmentActorContext actor,
        CancellationToken ct)
    {
        if (!AccountStatusConstants.IsValid(req.Status))
            throw new ReassignmentValidationException("Invalid account status.");

        var newStatus = AccountStatusConstants.Normalize(req.Status);
        var statusNote = string.IsNullOrWhiteSpace(req.StatusNote) ? null : req.StatusNote.Trim();
        var reasonForLost = string.IsNullOrWhiteSpace(req.ReasonForLost) ? null : req.ReasonForLost.Trim();

        if (newStatus == "not_quoted" && string.IsNullOrWhiteSpace(statusNote))
            throw new ReassignmentValidationException("Status Note is mandatory when status is Not Quoted.");

        if (newStatus == "rejected" && string.IsNullOrWhiteSpace(reasonForLost))
            throw new ReassignmentValidationException("Reason For Lost is required when status is Rejected.");

        if (newStatus == "convert_to_po" && (!req.PoValue.HasValue || req.PoValue.Value <= 0))
            throw new ReassignmentValidationException("PO Value must be greater than zero when converting to PO.");

        var entity = await _db.Leads.FirstOrDefaultAsync(x => x.Id == accountId && !x.IsDeleted, ct)
            ?? throw new ReassignmentNotFoundException("Account not found.");

        if (!actor.IsAdmin &&
            entity.OwnerUserId != actor.UserId &&
            entity.CreatedBy != actor.UserId &&
            (actor.OwnerCode <= 0 || entity.OwnerCode != actor.OwnerCode))
        {
            throw new ReassignmentForbiddenException("You do not have permission to change this account status.");
        }

        var oldStatus = entity.Status;
        var now = DateTime.UtcNow;

        await using var tx = await _db.Database.BeginTransactionAsync(ct);

        entity.Status = newStatus;
        entity.StatusDate = now;
        entity.UpdatedAt = now;

        if (!string.IsNullOrWhiteSpace(statusNote))
            entity.Remark = statusNote;

        if (newStatus == "rejected")
        {
            entity.ReasonForLost = reasonForLost;
            entity.LostDate = now;

            var linkedDeals = await _db.Deals
                .Where(d => !d.IsDeleted && (d.AccountId == entity.Id || d.SourceId == entity.Id))
                .ToListAsync(ct);

            foreach (var deal in linkedDeals)
            {
                var prevDealStatus = deal.Status;
                deal.Status = "lost";
                deal.UpdatedAt = now;
                _db.DealStatusHistories.Add(new PgDealStatusHistory
                {
                    DealId = deal.Id,
                    OldStatus = prevDealStatus,
                    NewStatus = "lost",
                    Remarks = $"Account marked rejected ({reasonForLost})",
                    ChangedBy = actor.UserId,
                    ChangedAt = now
                });
            }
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

            var existingDeal = await _db.Deals
                .FirstOrDefaultAsync(d => !d.IsDeleted && (d.AccountId == entity.Id || d.SourceId == entity.Id), ct);

            if (existingDeal is not null)
            {
                var prevDealStatus = existingDeal.Status;
                existingDeal.Status = "won";
                existingDeal.PoConverted = true;
                existingDeal.PoValue = poVal;
                if (existingDeal.DealValue <= 0) existingDeal.DealValue = poVal;
                existingDeal.OrderStatus = entity.OrderStatus;
                existingDeal.QuotationStatus = entity.QuotationStatus;
                existingDeal.Gstin = entity.Gstin ?? existingDeal.Gstin;
                existingDeal.JobNo = entity.JobNo ?? existingDeal.JobNo;
                existingDeal.PoConvertedAt ??= now;
                existingDeal.PoConvertedBy ??= actor.Name;
                existingDeal.UpdatedAt = now;

                _db.DealStatusHistories.Add(new PgDealStatusHistory
                {
                    DealId = existingDeal.Id,
                    OldStatus = prevDealStatus,
                    NewStatus = "won",
                    Remarks = $"Converted to PO (Value: {poVal})",
                    ChangedBy = actor.UserId,
                    ChangedAt = now
                });
            }
            else
            {
                var nextDealSeq = await _db.Database
                    .SqlQueryRaw<long>("SELECT nextval('seq_deals_number') AS \"Value\"")
                    .FirstAsync(ct);

                var newDeal = new PgDeal
                {
                    Id = ObjectId.GenerateNewId().ToString(),
                    DealNumber = $"DEAL-{nextDealSeq}",
                    DealName = entity.ProjectName ?? entity.AccountName,
                    Title = entity.AccountName,
                    AccountId = entity.Id,
                    AccountNumber = entity.AccountNumber ?? entity.AccountNo?.ToString(),
                    LinkedAccountName = entity.AccountName,
                    LinkedAccountNumber = entity.AccountNumber ?? entity.AccountNo?.ToString(),
                    CustomerName = entity.CustomerName ?? entity.AccountName,
                    SourceType = "lead",
                    SourceId = entity.Id,
                    DealOwner = entity.AccountOwner ?? actor.Name,
                    DealOwnerEmail = entity.AccountOwnerEmail ?? actor.Email,
                    OwnerUserId = entity.OwnerUserId ?? actor.UserId,
                    OwnerCode = entity.OwnerCode,
                    DealDate = now,
                    ProjectName = entity.ProjectName,
                    DealType = entity.DealType,
                    Description = entity.Description,
                    DealValue = entity.DealValue > 0 ? entity.DealValue : poVal,
                    PoValue = poVal,
                    Currency = "INR",
                    Status = "won",
                    Probability = 100,
                    ProductCategory = entity.ProductCategory,
                    ConsultantName = entity.ConsultantName,
                    PmcName = entity.PmcName,
                    Address = entity.Address,
                    City = entity.City,
                    State = entity.State,
                    Gstin = entity.Gstin,
                    JobNo = entity.JobNo,
                    QuotationStatus = entity.QuotationStatus,
                    OrderStatus = entity.OrderStatus,
                    PoConverted = true,
                    PoDate = now,
                    PoConvertedAt = now,
                    PoConvertedBy = actor.Name,
                    ContactPerson = entity.ContactPerson,
                    Designation = entity.Designation,
                    ContactEmail = entity.ContactEmail,
                    ContactMobile = entity.ContactMobile,
                    SecondaryPhone = entity.SecondaryPhone,
                    ContactsJson = entity.ContactsJson,
                    CreatedBy = actor.UserId,
                    CreatedByName = actor.Name,
                    CreatedByEmail = actor.Email,
                    CreatedAt = now,
                    UpdatedAt = now
                };
                _db.Deals.Add(newDeal);
            }
        }

        _db.AccountStatusHistories.Add(new PgAccountStatusHistory
        {
            AccountId = entity.Id,
            OldStatus = oldStatus,
            NewStatus = newStatus,
            StatusNote = statusNote,
            ReasonForLost = reasonForLost,
            PoValue = newStatus == "convert_to_po" ? req.PoValue : null,
            ChangedBy = actor.UserId,
            ChangedAt = now
        });

        _db.CrmActivities.Add(new PgCrmActivity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            EntityType = "account",
            EntityId = entity.Id,
            Tab = "system",
            Title = "Account Status Changed",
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

    public async Task<PgLeadAccount> UpdatePoValueAsync(
        string accountId,
        UpdateAccountPoValueRequest req,
        ReassignmentActorContext actor,
        CancellationToken ct)
    {
        if (req.PoValue <= 0)
            throw new ReassignmentValidationException("PO Value must be greater than zero.");

        var entity = await _db.Leads.FirstOrDefaultAsync(x => x.Id == accountId && !x.IsDeleted, ct)
            ?? throw new ReassignmentNotFoundException("Account not found.");

        if (!actor.IsAdmin &&
            entity.OwnerUserId != actor.UserId &&
            entity.CreatedBy != actor.UserId &&
            (actor.OwnerCode <= 0 || entity.OwnerCode != actor.OwnerCode))
        {
            throw new ReassignmentForbiddenException("You do not have permission to update PO Value.");
        }

        entity.PoValue = req.PoValue;
        entity.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return entity;
    }
}
