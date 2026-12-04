namespace LumosEventCRM.Application.DTOs.Crm;

public sealed record ReassignAccountRequest
{
    public string? OwnerUserId { get; init; }
    public long? OwnerCode { get; init; }
    public string? AccountOwner { get; init; }
    public string? AccountOwnerEmail { get; init; }
    public string? Description { get; init; }
    public string? Reason { get; init; }
    public bool AddReminder { get; init; } = true;
    public string? ReminderTiming { get; init; }
    public string? ReminderDate { get; init; }
    public string? ReminderTime { get; init; }
    public string? RemindAt { get; init; }
    public string? Message { get; init; }
}

public sealed record ReassignDealRequest
{
    public string? OwnerUserId { get; init; }
    public long? OwnerCode { get; init; }
    public string? DealOwner { get; init; }
    public string? DealOwnerEmail { get; init; }
    public string? Description { get; init; }
    public string? InternalComments { get; init; }
    public bool AddReminder { get; init; } = true;
    public string? ReminderTiming { get; init; }
    public string? ReminderDate { get; init; }
    public string? ReminderTime { get; init; }
    public string? RemindAt { get; init; }
    public string? Message { get; init; }
}

public sealed record ReassignmentActorContext(
    string UserId,
    string Name,
    string Email,
    string Role,
    long OwnerCode,
    bool HasExplicitReassignPermission)
{
    public bool IsAdmin => string.Equals(Role, "admin", StringComparison.OrdinalIgnoreCase);
}

public sealed class ReassignmentValidationException(string message) : Exception(message);
public sealed class ReassignmentForbiddenException(string message) : Exception(message);
public sealed class ReassignmentNotFoundException(string message) : Exception(message);
