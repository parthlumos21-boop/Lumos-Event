namespace LumosEventCRM.Infrastructure.Services.Remarks;

public record ReminderRequest(
    bool Enabled,
    DateTime? ReminderDate,
    string? ReminderTime,
    string? ReminderAction,
    string? ReminderPriority,
    string? AssignedUserId,
    string? AssignedToType,
    string? AssignedGroup,
    string? ReminderNote
);

public record CreateRemarkRequest(
    string EntityType,
    string EntityId,
    string? AccountId,
    string? DealId,
    string Category,
    string Content,
    string? StartTime,
    string? EndTime,
    bool AllowOvernight,
    DateTime? RemarkDate,
    ReminderRequest? Reminder
);

public record UpdateRemarkRequest(string Content);

public record RemarkReminderDto(
    string Id,
    string RemarkId,
    string? AccountId,
    string? DealId,
    DateTime ReminderDate,
    string ReminderTime,
    string ReminderAction,
    string ReminderPriority,
    string? AssignedUserId,
    string? AssignedUserName,
    string? AssignedToType,
    string? AssignedGroup,
    string? ReminderNote,
    bool IsCompleted,
    DateTime CreatedAt
);

public record RemarkResponseDto(
    string Id,
    string? AccountId,
    string? DealId,
    string RelatedEntityId,
    string RelatedEntityType,
    string Category,
    string Content,
    string? StartTime,
    string? EndTime,
    int? CallDurationMinutes,
    DateTime? RemarkDate,
    string CreatedBy,
    string CreatorName,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    RemarkReminderDto? Reminder
);

public record PagedRemarksResponseDto(
    IReadOnlyList<RemarkResponseDto> Items,
    int Total,
    int Page,
    int Limit,
    int TotalPages
);
