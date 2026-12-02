using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL;
using LumosEventCRM.Infrastructure.Persistence.PostgreSQL.Entities;
using Microsoft.EntityFrameworkCore;
using MongoDB.Bson;
using MongoDB.Driver;

namespace LumosEventCRM.DataMigration;

public record CollectionMigrationResult(
    string CollectionName,
    long MongoCount,
    long PgCount,
    int Migrated,
    int Failed,
    List<string> Errors);

public class MigrationRunner
{
    private readonly IMongoDatabase _mongo;
    private readonly AppDbContext _pg;
    private const int BatchSize = 200;

    public MigrationRunner(IMongoDatabase mongo, AppDbContext pg)
    {
        _mongo = mongo;
        _pg = pg;
    }

    public async Task<List<CollectionMigrationResult>> RunAllAsync(CancellationToken ct = default)
    {
        var results = new List<CollectionMigrationResult>
        {
            await MigrateCollectionAsync<UserEntity, PgUser>("users", MapUser, (pg, e) => pg.Users, ct),
            await MigrateCollectionAsync<SessionEntity, PgSession>("sessions", MapSession, (pg, _) => pg.Sessions, ct),
            await MigrateCollectionAsync<QRCodeEntity, PgQRCode>("lumos_qr_codes", MapQr, (pg, _) => pg.QRCodes, ct),
            await MigrateCollectionAsync<GuestEntity, PgGuest>("lumos_event", MapGuest, (pg, _) => pg.Guests, ct),
            await MigrateCollectionAsync<GuestActivityEntity, PgGuestActivity>("guest_activities", MapGuestAct, (pg, _) => pg.GuestActivities, ct),
            await MigrateCollectionAsync<GuestAuditLogEntity, PgGuestAuditLog>("guest_audit_logs", MapGuestAudit, (pg, _) => pg.GuestAuditLogs, ct),
            await MigrateCollectionAsync<AppointmentEntity, PgAppointment>("lumos_appointments", MapAppt, (pg, _) => pg.Appointments, ct),
            await MigrateCollectionAsync<AppointmentActivityEntity, PgAppointmentActivity>("appointment_activities", MapApptAct, (pg, _) => pg.AppointmentActivities, ct),
            await MigrateCollectionAsync<AppointmentAuditLogEntity, PgAppointmentAuditLog>("appointment_audit_logs", MapApptAudit, (pg, _) => pg.AppointmentAuditLogs, ct),
            await MigrateCollectionAsync<LeadAccountEntity, PgLeadAccount>("leads", MapLead, (pg, _) => pg.Leads, ct),
            await MigrateCollectionAsync<DealEntity, PgDeal>("deals", MapDeal, (pg, _) => pg.Deals, ct),
            await MigrateCollectionAsync<CrmActivityEntity, PgCrmActivity>("crm_activities", MapCrmAct, (pg, _) => pg.CrmActivities, ct),
            await MigrateCollectionAsync<CrmQuotationEntity, PgCrmQuotation>("crm_quotations", MapCrmQt, (pg, _) => pg.CrmQuotations, ct),
            await MigrateCollectionAsync<CrmReminderEntity, PgCrmReminder>("crm_reminders", MapCrmRem, (pg, _) => pg.CrmReminders, ct)
        };

        await SyncSequencesAsync(ct);
        return results;
    }

    private async Task<CollectionMigrationResult> MigrateCollectionAsync<TMongo, TPg>(
        string collectionName,
        Func<TMongo, TPg> mapper,
        Func<AppDbContext, TPg?, DbSet<TPg>> dbSetSelector,
        CancellationToken ct)
        where TMongo : class
        where TPg : class
    {
        var col = _mongo.GetCollection<TMongo>(collectionName);
        var mongoCount = await col.CountDocumentsAsync(FilterDefinition<TMongo>.Empty, cancellationToken: ct);
        var dbSet = dbSetSelector(_pg, null);
        var migrated = 0;
        var failed = 0;
        var errors = new List<string>();

        using var cursor = await col.Find(FilterDefinition<TMongo>.Empty, new FindOptions { BatchSize = BatchSize })
            .ToCursorAsync(ct);

        while (await cursor.MoveNextAsync(ct))
        {
            var batch = cursor.Current.ToList();
            if (batch.Count == 0) continue;

            foreach (var doc in batch)
            {
                try
                {
                    var entity = mapper(doc);
                    var idProp = typeof(TPg).GetProperty("Id");
                    var idVal = idProp?.GetValue(entity)?.ToString() ?? string.Empty;

                    var existing = await dbSet.FindAsync(new object[] { idVal }, ct);
                    if (existing is not null)
                    {
                        _pg.Entry(existing).CurrentValues.SetValues(entity);
                    }
                    else
                    {
                        await dbSet.AddAsync(entity, ct);
                    }
                    migrated++;
                }
                catch (Exception ex)
                {
                    failed++;
                    errors.Add($"[{collectionName}] Error: {ex.Message}");
                }
            }

            await _pg.SaveChangesAsync(ct);
            _pg.ChangeTracker.Clear();
        }

        var pgCount = await dbSet.LongCountAsync(ct);
        return new CollectionMigrationResult(collectionName, mongoCount, pgCount, migrated, failed, errors);
    }

    private async Task SyncSequencesAsync(CancellationToken ct)
    {
        var maxLeadNo = await _pg.Leads.MaxAsync(x => (long?)x.AccountNo, ct) ?? 1001;
        await _pg.Database.ExecuteSqlAsync($"SELECT setval('seq_leads_account_no', {Math.Max(maxLeadNo, 1001)});", ct);

        var apptCount = await _pg.Appointments.LongCountAsync(ct);
        await _pg.Database.ExecuteSqlAsync($"SELECT setval('seq_appointments_sr_no', {Math.Max(apptCount + 1000, 1010)});", ct);

        var dealCount = await _pg.Deals.LongCountAsync(ct);
        await _pg.Database.ExecuteSqlAsync($"SELECT setval('seq_deals_number', {Math.Max(dealCount + 1000, 1001)});", ct);
    }

    private static PgUser MapUser(UserEntity u) => new()
    {
        Id = u.Id,
        Name = u.Name,
        Role = u.Role,
        Department = u.Department,
        Email = u.Email,
        Password = u.Password,
        PlainPassword = u.PlainPassword,
        CreatedAt = BsonMappingHelpers.EnsureUtc(u.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(u.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(u.ExtraElements)
    };

    private static PgSession MapSession(SessionEntity s) => new()
    {
        Id = s.Id,
        UserId = s.UserId,
        RefreshToken = s.RefreshToken,
        UserAgent = s.UserAgent,
        IsValid = s.IsValid,
        CreatedAt = BsonMappingHelpers.EnsureUtc(s.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(s.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(s.ExtraElements)
    };

    private static PgQRCode MapQr(QRCodeEntity q) => new()
    {
        Id = q.Id,
        CodeId = q.CodeId,
        Title = q.Title,
        TargetUrl = q.TargetUrl,
        QrDataUrl = q.QrDataUrl,
        Format = q.Format,
        Status = q.Status,
        MetadataJson = BsonMappingHelpers.ToJson(q.Metadata),
        CreatedByJson = BsonMappingHelpers.ToJson(q.CreatedBy),
        CreatedAt = BsonMappingHelpers.EnsureUtc(q.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(q.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(q.ExtraElements)
    };

    private static PgGuest MapGuest(GuestEntity g) => new()
    {
        Id = g.Id,
        Relationship = g.Relationship,
        GuestName = g.Guest.Name,
        GuestPhone = g.Guest.Phone,
        GuestEmail = g.Guest.Email,
        GuestCompany = g.Guest.Company,
        EventDate = BsonMappingHelpers.EnsureUtc(g.Event.EventDate),
        Rating = g.Feedback.Rating,
        StaffRating = g.Feedback.StaffRating,
        FollowUpRequired = g.FollowUp.Required,
        CreatedByUserId = BsonMappingHelpers.BsonValToString(g.CreatedBy.UserId),
        CreatedByEmail = g.CreatedBy.Email,
        CreatedByRole = g.CreatedBy.Role,
        EventJson = BsonMappingHelpers.ToJson(g.Event),
        GuestJson = BsonMappingHelpers.ToJson(g.Guest),
        InterestsJson = BsonMappingHelpers.ToJson(g.Interests),
        FollowUpJson = BsonMappingHelpers.ToJson(g.FollowUp),
        FeedbackJson = BsonMappingHelpers.ToJson(g.Feedback),
        CreatedByJson = BsonMappingHelpers.ToJson(new
        {
            userId = BsonMappingHelpers.BsonValToString(g.CreatedBy.UserId),
            name = g.CreatedBy.Name,
            email = g.CreatedBy.Email,
            role = g.CreatedBy.Role
        }),
        UpdatedByJson = g.UpdatedBy is null ? null : BsonMappingHelpers.ToJson(new
        {
            userId = BsonMappingHelpers.BsonValToString(g.UpdatedBy.UserId),
            name = g.UpdatedBy.Name,
            email = g.UpdatedBy.Email,
            role = g.UpdatedBy.Role
        }),
        CreatedAt = BsonMappingHelpers.EnsureUtc(g.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(g.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(g.ExtraElements)
    };

    private static PgGuestActivity MapGuestAct(GuestActivityEntity a) => new()
    {
        Id = a.Id,
        GuestId = a.GuestId,
        ActivityType = a.ActivityType,
        Title = a.Title,
        Description = a.Description,
        ActivityDate = BsonMappingHelpers.EnsureUtc(a.ActivityDate),
        CreatedByJson = BsonMappingHelpers.ToJson(new
        {
            userId = BsonMappingHelpers.BsonValToString(a.CreatedBy.UserId),
            name = a.CreatedBy.Name,
            email = a.CreatedBy.Email,
            role = a.CreatedBy.Role
        }),
        CreatedAt = BsonMappingHelpers.EnsureUtc(a.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(a.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(a.ExtraElements)
    };

    private static PgGuestAuditLog MapGuestAudit(GuestAuditLogEntity l) => new()
    {
        Id = l.Id,
        RecordId = l.RecordId,
        CollectionName = l.CollectionName,
        Action = l.Action,
        ChangedByJson = BsonMappingHelpers.ToJson(new
        {
            userId = BsonMappingHelpers.BsonValToString(l.ChangedBy.UserId),
            name = l.ChangedBy.Name,
            email = l.ChangedBy.Email,
            role = l.ChangedBy.Role
        }),
        ChangedAt = BsonMappingHelpers.EnsureUtc(l.ChangedAt),
        ChangesJson = BsonMappingHelpers.ToJson(l.Changes.Select(c => new
        {
            field = c.Field,
            fieldLabel = c.FieldLabel,
            oldValue = BsonMappingHelpers.BsonValToString(c.OldValue),
            newValue = BsonMappingHelpers.BsonValToString(c.NewValue)
        })),
        Remarks = l.Remarks,
        CreatedAt = BsonMappingHelpers.EnsureUtc(l.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(l.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(l.ExtraElements)
    };

    private static PgAppointment MapAppt(AppointmentEntity a) => new()
    {
        Id = a.Id,
        SrNo = a.SrNo,
        ClientName = a.ClientName,
        Location = a.Location,
        Contact = a.Contact,
        Reference = a.Reference,
        ReferenceName = a.ReferenceName,
        InternalReference = a.InternalReference,
        Requirements = a.Requirements,
        AppointmentDate = BsonMappingHelpers.EnsureUtc(a.AppointmentDate),
        AppointmentTime = a.AppointmentTime,
        Remark = a.Remark,
        Status = a.Status,
        CreatedByUserId = BsonMappingHelpers.BsonValToString(a.CreatedBy.UserId),
        CreatedByJson = BsonMappingHelpers.ToJson(new
        {
            userId = BsonMappingHelpers.BsonValToString(a.CreatedBy.UserId),
            name = a.CreatedBy.Name,
            email = a.CreatedBy.Email,
            role = a.CreatedBy.Role
        }),
        UpdatedByJson = a.UpdatedBy is null ? null : BsonMappingHelpers.ToJson(new
        {
            userId = BsonMappingHelpers.BsonValToString(a.UpdatedBy.UserId),
            name = a.UpdatedBy.Name,
            email = a.UpdatedBy.Email,
            role = a.UpdatedBy.Role
        }),
        LogActivityJson = BsonMappingHelpers.ToJson(a.LogActivity.Select(l => new
        {
            id = l.Id,
            activityType = l.ActivityType,
            titleSummary = l.TitleSummary,
            activityDateTime = BsonMappingHelpers.EnsureUtc(l.ActivityDateTime),
            detailedNotes = l.DetailedNotes,
            createdByLog = new
            {
                userId = BsonMappingHelpers.BsonValToString(l.CreatedByLog.UserId),
                name = l.CreatedByLog.Name,
                email = l.CreatedByLog.Email,
                role = l.CreatedByLog.Role
            },
            createdAt = BsonMappingHelpers.EnsureUtc(l.CreatedAt)
        })),
        FollowUpsJson = BsonMappingHelpers.ToJson(a.FollowUps.Select(f => new
        {
            id = f.Id,
            followUpId = f.FollowUpId,
            followUpDate = BsonMappingHelpers.EnsureUtc(f.FollowUpDate),
            followUpTime = f.FollowUpTime,
            notes = f.Notes,
            appointmentOwner = new
            {
                userId = BsonMappingHelpers.BsonValToString(f.AppointmentOwner.UserId),
                name = f.AppointmentOwner.Name,
                email = f.AppointmentOwner.Email,
                role = f.AppointmentOwner.Role
            },
            assignedTo = f.AssignedTo is null ? null : new
            {
                userId = BsonMappingHelpers.BsonValToString(f.AssignedTo.UserId),
                name = f.AssignedTo.Name,
                email = f.AssignedTo.Email,
                role = f.AssignedTo.Role
            },
            reminder = new
            {
                enabled = f.Reminder.Enabled,
                reminderBefore = f.Reminder.ReminderBefore,
                reminderUnit = f.Reminder.ReminderUnit,
                reminderAt = BsonMappingHelpers.EnsureUtc(f.Reminder.ReminderAt),
                isSent = f.Reminder.IsSent,
                sentAt = BsonMappingHelpers.EnsureUtc(f.Reminder.SentAt),
                notifyRecipients = f.Reminder.NotifyRecipients.Select(r => new
                {
                    id = r.Id,
                    userId = BsonMappingHelpers.BsonValToString(r.UserId),
                    email = r.Email,
                    name = r.Name,
                    role = r.Role,
                    isNotified = r.IsNotified,
                    notifiedAt = BsonMappingHelpers.EnsureUtc(r.NotifiedAt)
                })
            },
            status = f.Status,
            createdBy = new
            {
                userId = BsonMappingHelpers.BsonValToString(f.CreatedBy.UserId),
                name = f.CreatedBy.Name,
                email = f.CreatedBy.Email,
                role = f.CreatedBy.Role
            },
            completedAt = BsonMappingHelpers.EnsureUtc(f.CompletedAt),
            createdAt = BsonMappingHelpers.EnsureUtc(f.CreatedAt),
            updatedAt = BsonMappingHelpers.EnsureUtc(f.UpdatedAt)
        })),
        CreatedAt = BsonMappingHelpers.EnsureUtc(a.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(a.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(a.ExtraElements)
    };

    private static PgAppointmentActivity MapApptAct(AppointmentActivityEntity a) => new()
    {
        Id = a.Id,
        AppointmentId = a.AppointmentId,
        ActivityType = a.ActivityType,
        Title = a.Title,
        Description = a.Description,
        ActivityDate = BsonMappingHelpers.EnsureUtc(a.ActivityDate),
        CreatedByJson = BsonMappingHelpers.ToJson(new
        {
            userId = BsonMappingHelpers.BsonValToString(a.CreatedBy.UserId),
            name = a.CreatedBy.Name,
            email = a.CreatedBy.Email,
            role = a.CreatedBy.Role
        }),
        CreatedAt = BsonMappingHelpers.EnsureUtc(a.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(a.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(a.ExtraElements)
    };

    private static PgAppointmentAuditLog MapApptAudit(AppointmentAuditLogEntity l) => new()
    {
        Id = l.Id,
        RecordId = l.RecordId,
        CollectionName = l.CollectionName,
        Action = l.Action,
        ChangedByJson = BsonMappingHelpers.ToJson(new
        {
            userId = BsonMappingHelpers.BsonValToString(l.ChangedBy.UserId),
            name = l.ChangedBy.Name,
            email = l.ChangedBy.Email,
            role = l.ChangedBy.Role
        }),
        ChangedAt = BsonMappingHelpers.EnsureUtc(l.ChangedAt),
        ChangesJson = BsonMappingHelpers.ToJson(l.Changes.Select(c => new
        {
            field = c.Field,
            fieldLabel = c.FieldLabel,
            oldValue = BsonMappingHelpers.BsonValToString(c.OldValue),
            newValue = BsonMappingHelpers.BsonValToString(c.NewValue)
        })),
        Remarks = l.Remarks,
        CreatedAt = BsonMappingHelpers.EnsureUtc(l.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(l.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(l.ExtraElements)
    };

    private static PgLeadAccount MapLead(LeadAccountEntity l) => new()
    {
        Id = l.Id,
        LegacyId = BsonMappingHelpers.BsonValToString(l.LegacyId),
        AccountNo = l.AccountNo,
        AccountNumber = l.AccountNumber,
        AccountName = l.AccountName,
        CustomerName = l.CustomerName,
        VerticalName = l.VerticalName,
        AccountOwner = l.AccountOwner,
        AccountOwnerEmail = l.AccountOwnerEmail,
        OwnerUserId = BsonMappingHelpers.BsonValToString(l.OwnerUserId),
        AccountCategory = l.AccountCategory,
        AccountSource = l.AccountSource,
        IndustryType = l.IndustryType,
        CustomerType = l.CustomerType,
        State = l.State,
        City = l.City,
        Pincode = l.Pincode,
        Address = l.Address,
        Remark = l.Remark,
        AccountDate = BsonMappingHelpers.EnsureUtc(l.AccountDate),
        ConsultantName = l.ConsultantName,
        InquiryRefNo = l.InquiryRefNo,
        InquiryRefDate = BsonMappingHelpers.EnsureUtc(l.InquiryRefDate),
        ProjectName = l.ProjectName,
        ProjectType = l.ProjectType,
        ProductCategory = l.ProductCategory,
        DealDate = BsonMappingHelpers.EnsureUtc(l.DealDate),
        DealType = l.DealType,
        DealOwner = l.DealOwner,
        Description = l.Description,
        PoValue = l.PoValue,
        DealValue = l.DealValue,
        PmcName = l.PmcName,
        ExpectedClosureDate = BsonMappingHelpers.EnsureUtc(l.ExpectedClosureDate),
        Probability = l.Probability,
        CustomerRefNo = l.CustomerRefNo,
        CustomerRefDate = BsonMappingHelpers.EnsureUtc(l.CustomerRefDate),
        Gstin = l.Gstin,
        JobNo = l.JobNo,
        QuotationStatus = l.QuotationStatus,
        OrderStatus = l.OrderStatus,
        ContactPerson = l.ContactPerson,
        Designation = l.Designation,
        ContactEmail = l.ContactEmail,
        ContactMobile = l.ContactMobile,
        SecondaryPhone = l.SecondaryPhone,
        ContactsJson = BsonMappingHelpers.ToJson(l.Contacts),
        Status = l.Status,
        CustomerPriority = l.CustomerPriority,
        FormType = l.FormType,
        IsDeleted = l.IsDeleted,
        DeletedAt = BsonMappingHelpers.EnsureUtc(l.DeletedAt),
        DeletedBy = BsonMappingHelpers.BsonValToString(l.DeletedBy),
        CompanyId = BsonMappingHelpers.BsonValToString(l.CompanyId),
        CreatedBy = BsonMappingHelpers.BsonValToString(l.CreatedBy),
        CreatedByName = l.CreatedByName,
        CreatedByEmail = l.CreatedByEmail,
        CreatedAt = BsonMappingHelpers.EnsureUtc(l.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(l.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(l.ExtraElements)
    };

    private static PgDeal MapDeal(DealEntity d) => new()
    {
        Id = d.Id,
        LegacyId = BsonMappingHelpers.BsonValToString(d.LegacyId),
        DealNumber = d.DealNumber,
        DealName = d.DealName,
        Title = d.Title,
        AccountId = BsonMappingHelpers.BsonValToString(d.AccountId),
        AccountNumber = d.AccountNumber,
        LinkedAccountName = d.LinkedAccountName,
        LinkedAccountNumber = d.LinkedAccountNumber,
        CustomerName = d.CustomerName,
        CustomerNumber = d.CustomerNumber,
        SourceType = d.SourceType,
        SourceId = d.SourceId,
        DealOwner = d.DealOwner,
        DealOwnerEmail = d.DealOwnerEmail,
        OwnerUserId = BsonMappingHelpers.BsonValToString(d.OwnerUserId),
        DealDate = BsonMappingHelpers.EnsureUtc(d.DealDate),
        ProjectName = d.ProjectName,
        DealType = d.DealType,
        Description = d.Description,
        DealValue = d.DealValue,
        PoValue = d.PoValue,
        Currency = d.Currency,
        Status = d.Status,
        Probability = d.Probability,
        ExpectedClosureDate = BsonMappingHelpers.EnsureUtc(d.ExpectedClosureDate),
        ProductCategory = d.ProductCategory,
        ConsultantName = d.ConsultantName,
        PmcName = d.PmcName,
        Address = d.Address,
        City = d.City,
        State = d.State,
        CustomerRefNo = d.CustomerRefNo,
        CustomerRefDate = BsonMappingHelpers.EnsureUtc(d.CustomerRefDate),
        Gstin = d.Gstin,
        JobNo = d.JobNo,
        QuotationStatus = d.QuotationStatus,
        OrderStatus = d.OrderStatus,
        PoConverted = d.PoConverted,
        PoNumber = d.PoNumber,
        PoDate = BsonMappingHelpers.EnsureUtc(d.PoDate),
        PoConvertedAt = BsonMappingHelpers.EnsureUtc(d.PoConvertedAt),
        PoConvertedBy = d.PoConvertedBy,
        ContactPerson = d.ContactPerson,
        Designation = d.Designation,
        ContactEmail = d.ContactEmail,
        ContactMobile = d.ContactMobile,
        SecondaryPhone = d.SecondaryPhone,
        ContactsJson = BsonMappingHelpers.ToJson(d.Contacts),
        CompanyId = BsonMappingHelpers.BsonValToString(d.CompanyId),
        CreatedBy = BsonMappingHelpers.BsonValToString(d.CreatedBy),
        CreatedByName = d.CreatedByName,
        CreatedByEmail = d.CreatedByEmail,
        CreatedAt = BsonMappingHelpers.EnsureUtc(d.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(d.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(d.ExtraElements)
    };

    private static PgCrmActivity MapCrmAct(CrmActivityEntity a) => new()
    {
        Id = a.Id,
        EntityType = a.EntityType,
        EntityId = a.EntityId,
        Tab = a.Tab,
        Title = a.Title,
        Notes = a.Notes,
        MetadataJson = BsonMappingHelpers.ToLegacyJson(a.Metadata),
        FollowUpDate = BsonMappingHelpers.EnsureUtc(a.FollowUpDate),
        FollowUpStatus = a.FollowUpStatus,
        AssignedTo = a.AssignedTo,
        CreatedBy = BsonMappingHelpers.BsonValToString(a.CreatedBy),
        CreatedByName = a.CreatedByName,
        CreatedByEmail = a.CreatedByEmail,
        CreatedAt = BsonMappingHelpers.EnsureUtc(a.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(a.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(a.ExtraElements)
    };

    private static PgCrmQuotation MapCrmQt(CrmQuotationEntity q) => new()
    {
        Id = q.Id,
        QuotationNumber = q.QuotationNumber,
        EntityType = q.EntityType,
        EntityId = q.EntityId,
        CustomerName = q.CustomerName,
        ProjectName = q.ProjectName,
        ItemsJson = BsonMappingHelpers.ToJson(q.Items),
        SubTotal = q.SubTotal,
        TaxPercent = q.TaxPercent,
        TaxAmount = q.TaxAmount,
        TotalAmount = q.TotalAmount,
        ValidUntil = BsonMappingHelpers.EnsureUtc(q.ValidUntil),
        Notes = q.Notes,
        Status = q.Status,
        CreatedBy = BsonMappingHelpers.BsonValToString(q.CreatedBy),
        CreatedByName = q.CreatedByName,
        CreatedByEmail = q.CreatedByEmail,
        CreatedAt = BsonMappingHelpers.EnsureUtc(q.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(q.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(q.ExtraElements)
    };

    private static PgCrmReminder MapCrmRem(CrmReminderEntity r) => new()
    {
        Id = r.Id,
        EntityType = r.EntityType,
        EntityId = r.EntityId,
        Title = r.Title,
        Description = r.Description,
        RemindAt = BsonMappingHelpers.EnsureUtc(r.RemindAt),
        AssignedToUserId = BsonMappingHelpers.BsonValToString(r.AssignedToUserId),
        AssignedToName = r.AssignedToName,
        Status = r.Status,
        CreatedBy = BsonMappingHelpers.BsonValToString(r.CreatedBy),
        CreatedByName = r.CreatedByName,
        CreatedByEmail = r.CreatedByEmail,
        CreatedAt = BsonMappingHelpers.EnsureUtc(r.CreatedAt),
        UpdatedAt = BsonMappingHelpers.EnsureUtc(r.UpdatedAt),
        LegacyDataJson = BsonMappingHelpers.ToLegacyJson(r.ExtraElements)
    };
}
