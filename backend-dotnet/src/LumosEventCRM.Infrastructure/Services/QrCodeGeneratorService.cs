using QRCoder;

namespace LumosEventCRM.Infrastructure.Services;

public interface IQrCodeGeneratorService
{
    string GeneratePngDataUrl(string targetUrl);
}

public class QrCodeGeneratorService : IQrCodeGeneratorService
{
    public string GeneratePngDataUrl(string targetUrl)
    {
        using var generator = new QRCodeGenerator();
        using var data = generator.CreateQrCode(targetUrl, QRCodeGenerator.ECCLevel.H);
        var pngQr = new PngByteQRCode(data);
        var bytes = pngQr.GetGraphic(20);
        return $"data:image/png;base64,{Convert.ToBase64String(bytes)}";
    }
}
