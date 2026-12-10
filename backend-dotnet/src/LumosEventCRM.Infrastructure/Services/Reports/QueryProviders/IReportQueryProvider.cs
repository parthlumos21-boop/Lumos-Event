namespace LumosEventCRM.Infrastructure.Services.Reports.QueryProviders;

public interface IReportQueryProvider
{
    string ModuleType { get; }

    Task<ReportExecutionResult> ExecuteAsync(
        string userId,
        bool isAdmin,
        ReportPreviewRequest request,
        IReadOnlyList<string>? resolvedGroupOwnerIds,
        CancellationToken ct = default);
}
