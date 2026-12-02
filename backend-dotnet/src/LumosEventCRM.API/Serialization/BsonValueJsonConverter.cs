using System.Text.Json;
using System.Text.Json.Serialization;
using MongoDB.Bson;

namespace LumosEventCRM.API.Serialization;

public class BsonValueJsonConverter : JsonConverter<BsonValue>
{
    public override BsonValue? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        return reader.TokenType switch
        {
            JsonTokenType.Null => BsonNull.Value,
            JsonTokenType.True => BsonBoolean.True,
            JsonTokenType.False => BsonBoolean.False,
            JsonTokenType.Number => reader.TryGetInt64(out var l) ? BsonValue.Create(l) : BsonValue.Create(reader.GetDouble()),
            JsonTokenType.String => BsonValue.Create(reader.GetString()),
            _ => BsonNull.Value
        };
    }

    public override void Write(Utf8JsonWriter writer, BsonValue value, JsonSerializerOptions options)
    {
        if (value is null || value.IsBsonNull)
        {
            writer.WriteNullValue();
            return;
        }

        switch (value.BsonType)
        {
            case BsonType.String:
                writer.WriteStringValue(value.AsString);
                break;
            case BsonType.ObjectId:
                writer.WriteStringValue(value.AsObjectId.ToString());
                break;
            case BsonType.Int32:
                writer.WriteNumberValue(value.AsInt32);
                break;
            case BsonType.Int64:
                writer.WriteNumberValue(value.AsInt64);
                break;
            case BsonType.Double:
                writer.WriteNumberValue(value.AsDouble);
                break;
            case BsonType.Decimal128:
                writer.WriteNumberValue((decimal)value.AsDecimal128);
                break;
            case BsonType.Boolean:
                writer.WriteBooleanValue(value.AsBoolean);
                break;
            case BsonType.DateTime:
                writer.WriteStringValue(value.ToUniversalTime());
                break;
            case BsonType.Array:
                writer.WriteStartArray();
                foreach (var item in value.AsBsonArray)
                {
                    Write(writer, item, options);
                }
                writer.WriteEndArray();
                break;
            case BsonType.Document:
                writer.WriteStartObject();
                foreach (var elem in value.AsBsonDocument)
                {
                    writer.WritePropertyName(elem.Name);
                    Write(writer, elem.Value, options);
                }
                writer.WriteEndObject();
                break;
            default:
                writer.WriteStringValue(value.ToString());
                break;
        }
    }
}

public class BsonDocumentJsonConverter : JsonConverter<BsonDocument>
{
    private readonly BsonValueJsonConverter _inner = new();

    public override BsonDocument? Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
        => null;

    public override void Write(Utf8JsonWriter writer, BsonDocument value, JsonSerializerOptions options)
        => _inner.Write(writer, value, options);
}
