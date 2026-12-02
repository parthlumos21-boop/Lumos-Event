using LumosEventCRM.Application.Configuration;
using LumosEventCRM.Domain.Entities;
using Microsoft.Extensions.Options;
using MongoDB.Driver;

namespace LumosEventCRM.Infrastructure.Persistence;

public interface IMongoDbContext
{
    IMongoDatabase Database { get; }
    IMongoCollection<UserEntity> Users { get; }
    IMongoCollection<SessionEntity> Sessions { get; }
    IMongoCollection<QRCodeEntity> QRCodes { get; }
    IMongoCollection<GuestEntity> Guests { get; }
    IMongoCollection<GuestActivityEntity> GuestActivities { get; }
    IMongoCollection<GuestAuditLogEntity> GuestAuditLogs { get; }
    IMongoCollection<AppointmentEntity> Appointments { get; }
    IMongoCollection<AppointmentActivityEntity> AppointmentActivities { get; }
    IMongoCollection<AppointmentAuditLogEntity> AppointmentAuditLogs { get; }
    IMongoCollection<LeadAccountEntity> Leads { get; }
    IMongoCollection<DealEntity> Deals { get; }
    IMongoCollection<CrmActivityEntity> CrmActivities { get; }
    IMongoCollection<CrmReminderEntity> CrmReminders { get; }
    IMongoCollection<CrmQuotationEntity> CrmQuotations { get; }
}

public class MongoDbContext : IMongoDbContext
{
    public IMongoDatabase Database { get; }

    public MongoDbContext(IOptions<MongoSettings> options)
    {
        var settings = options.Value;
        var mongoUrl = new MongoUrl(settings.ConnectionString);
        var client = new MongoClient(mongoUrl);
        var dbName = !string.IsNullOrWhiteSpace(mongoUrl.DatabaseName)
            ? mongoUrl.DatabaseName
            : settings.DatabaseName;
        Database = client.GetDatabase(dbName);
    }

    public IMongoCollection<UserEntity> Users => Database.GetCollection<UserEntity>("users");
    public IMongoCollection<SessionEntity> Sessions => Database.GetCollection<SessionEntity>("sessions");
    public IMongoCollection<QRCodeEntity> QRCodes => Database.GetCollection<QRCodeEntity>("lumos_qr_codes");
    public IMongoCollection<GuestEntity> Guests => Database.GetCollection<GuestEntity>("lumos_event");
    public IMongoCollection<GuestActivityEntity> GuestActivities => Database.GetCollection<GuestActivityEntity>("guest_activities");
    public IMongoCollection<GuestAuditLogEntity> GuestAuditLogs => Database.GetCollection<GuestAuditLogEntity>("guest_audit_logs");
    public IMongoCollection<AppointmentEntity> Appointments => Database.GetCollection<AppointmentEntity>("lumos_appointments");
    public IMongoCollection<AppointmentActivityEntity> AppointmentActivities => Database.GetCollection<AppointmentActivityEntity>("appointment_activities");
    public IMongoCollection<AppointmentAuditLogEntity> AppointmentAuditLogs => Database.GetCollection<AppointmentAuditLogEntity>("appointment_audit_logs");
    public IMongoCollection<LeadAccountEntity> Leads => Database.GetCollection<LeadAccountEntity>("leads");
    public IMongoCollection<DealEntity> Deals => Database.GetCollection<DealEntity>("deals");
    public IMongoCollection<CrmActivityEntity> CrmActivities => Database.GetCollection<CrmActivityEntity>("crm_activities");
    public IMongoCollection<CrmReminderEntity> CrmReminders => Database.GetCollection<CrmReminderEntity>("crm_reminders");
    public IMongoCollection<CrmQuotationEntity> CrmQuotations => Database.GetCollection<CrmQuotationEntity>("crm_quotations");
}
