namespace LumosEventCRM.Infrastructure.Services.Quotations;

public interface IFinancialYearService
{
    int GetFinancialYear(DateTime referenceDate);
}

public class FinancialYearService : IFinancialYearService
{
    /// <summary>
    /// Indian Financial Year (April 1 – March 31): month >= 4 uses current year; Jan–Mar uses year - 1.
    /// </summary>
    public int GetFinancialYear(DateTime referenceDate)
        => referenceDate.Month >= 4 ? referenceDate.Year : referenceDate.Year - 1;
}
