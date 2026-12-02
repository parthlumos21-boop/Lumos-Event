using System.Text.RegularExpressions;

namespace LumosEventCRM.Infrastructure.Services.Quotations;

public interface IQuotationRevisionNumberService
{
    string StripRevisionSuffix(string quotationNumber);
    string FormatRevisionNumber(string baseQuotationNumber, int revisionNo);
    string FormatRevisionCode(int revisionNo);
    int ParseRevisionNo(string? revisionCode);
}

public class QuotationRevisionNumberService : IQuotationRevisionNumberService
{
    private static readonly Regex SuffixRegex = new(@"-R\d+$", RegexOptions.IgnoreCase | RegexOptions.Compiled);
    private static readonly Regex CodeRegex = new(@"^R(\d+)$", RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public string StripRevisionSuffix(string quotationNumber)
        => string.IsNullOrWhiteSpace(quotationNumber)
            ? string.Empty
            : SuffixRegex.Replace(quotationNumber.Trim(), string.Empty);

    public string FormatRevisionNumber(string baseQuotationNumber, int revisionNo)
    {
        var cleanBase = StripRevisionSuffix(baseQuotationNumber);
        return revisionNo <= 0 ? cleanBase : $"{cleanBase}-R{revisionNo}";
    }

    public string FormatRevisionCode(int revisionNo)
        => $"R{Math.Max(0, revisionNo)}";

    public int ParseRevisionNo(string? revisionCode)
    {
        if (string.IsNullOrWhiteSpace(revisionCode)) return 0;
        var m = CodeRegex.Match(revisionCode.Trim());
        return m.Success && int.TryParse(m.Groups[1].Value, out var n) ? n : 0;
    }
}
