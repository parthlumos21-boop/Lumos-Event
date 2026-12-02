using LumosEventCRM.Application.Configuration;
using LumosEventCRM.Domain.Entities;
using LumosEventCRM.Infrastructure.Security;
using LumosEventCRM.Infrastructure.Services;
using Microsoft.Extensions.Options;
using MongoDB.Bson;

namespace LumosEventCRM.UnitTests;

public class ServicesAndSecurityTests
{
    [Fact]
    public void JwtTokenService_GeneratesAndValidatesRefreshToken()
    {
        var settings = Options.Create(new JwtSettings
        {
            Secret = "unit_test_access_secret_key_1234567890",
            RefreshSecret = "unit_test_refresh_secret_key_1234567890",
            AccessTokenMinutes = 60,
            RefreshTokenDays = 365
        });

        var svc = new JwtTokenService(settings);
        var user = new UserEntity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            Name = "Keval",
            Email = "keval@lumos.com",
            Role = "admin",
            Department = "Sales"
        };

        var (access, refresh) = svc.GenerateTokens(user);
        Assert.False(string.IsNullOrWhiteSpace(access));
        Assert.False(string.IsNullOrWhiteSpace(refresh));

        var parsedUserId = svc.ValidateRefreshTokenAndGetUserId(refresh);
        Assert.Equal(user.Id, parsedUserId);
    }

    [Fact]
    public void QrCodeGeneratorService_GeneratesValidPngDataUrl()
    {
        var svc = new QrCodeGeneratorService();
        var dataUrl = svc.GeneratePngDataUrl("http://localhost:6001/form");
        Assert.StartsWith("data:image/png;base64,", dataUrl);
        Assert.True(dataUrl.Length > 100);
    }

    [Fact]
    public void GuestExportService_GeneratesExcelAndSinglePageEmptyPdf()
    {
        var svc = new GuestExportService();
        var cols = svc.ResolveColumns(null);
        Assert.Equal(10, cols.Count);

        var emptyPdf = svc.GeneratePdf(Array.Empty<GuestEntity>(), cols, "Empty Report", "DD/MM/YYYY", true, true, "All");
        Assert.True(emptyPdf.Length > 500);
        Assert.Equal((byte)'%', emptyPdf[0]);
        Assert.Equal((byte)'P', emptyPdf[1]);

        var sample = new List<GuestEntity>
        {
            new()
            {
                Id = ObjectId.GenerateNewId().ToString(),
                Guest = new GuestContactInfo { Name = "Test Guest", Phone = "9898989898", Email = "t@example.com" },
                Feedback = new GuestFeedbackInfo { Rating = 5, StaffRating = 5 },
                CreatedAt = DateTime.UtcNow
            }
        };
        var xlsx = svc.GenerateExcel(sample, cols, "Sample Report", "DD/MM/YYYY", true, true, "Today");
        Assert.True(xlsx.Length > 1000);
        Assert.Equal((byte)'P', xlsx[0]); // ZIP/XLSX magic bytes PK
        Assert.Equal((byte)'K', xlsx[1]);
    }

    [Fact]
    public void CrmQuotationPdfService_GeneratesPdf()
    {
        var svc = new CrmQuotationPdfService();
        var q = new CrmQuotationEntity
        {
            Id = ObjectId.GenerateNewId().ToString(),
            QuotationNumber = "QT-2026-0001",
            CustomerName = "Test Account",
            ProjectName = "Industrial Setup",
            Items = new List<CrmQuotationItem>
            {
                new() { Description = "Controller Unit", Quantity = 2, UnitPrice = 10000, Amount = 20000 }
            },
            SubTotal = 20000,
            TaxPercent = 18,
            TaxAmount = 3600,
            TotalAmount = 23600
        };

        var pdf = svc.GenerateQuotationPdf(q);
        Assert.True(pdf.Length > 500);
        Assert.Equal((byte)'%', pdf[0]);
        Assert.Equal((byte)'P', pdf[1]);
    }
}
