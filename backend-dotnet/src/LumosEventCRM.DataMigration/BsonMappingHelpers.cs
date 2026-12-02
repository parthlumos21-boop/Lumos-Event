using System.Text.Json;
using MongoDB.Bson;
using MongoDB.Bson.IO;

namespace LumosEventCRM.DataMigration;

public static class BsonMappingHelpers
{
    private static readonly JsonWriterSettings RelaxedJson = new() { OutputMode = JsonOutputMode.RelaxedExtendedJson };

    public static string? ToLegacyJson(BsonDocument? extra)
    {
        if (extra is null || extra.ElementCount == 0) return null;
        return extra.ToJson(RelaxedJson);
    }

    public static string ToJson<T>(T value)
        => JsonSerializer.Serialize(value);

    public static string? BsonValToString(BsonValue? val)
    {
        if (val is null || val.IsBsonNull) return null;
        return val.BsonType switch
        {
            BsonType.ObjectId => val.AsObjectId.ToString(),
            BsonType.String => val.AsString,
            BsonType.Int32 => val.AsInt32.ToString(),
            BsonType.Int64 => val.AsInt64.ToString(),
            _ => val.ToString()
        };
    }

    public static DateTime EnsureUtc(DateTime dt)
        => dt.Kind == DateTimeKind.Utc ? dt : DateTime.SpecifyKind(dt, DateTimeKind.Utc);

    public static DateTime? EnsureUtc(DateTime? dt)
        => dt.HasValue ? EnsureUtc(dt.Value) : null;
}
