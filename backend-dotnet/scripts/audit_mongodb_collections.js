// Read-only MongoDB schema & BSON type audit script for LumosEvent
// Usage: mongosh mongodb://127.0.0.1:27017/LumosEvent --quiet backend-dotnet/scripts/audit_mongodb_collections.js

function detectBsonType(val) {
  if (val === null) return 'null';
  if (val === undefined) return 'undefined';
  if (val instanceof ObjectId) return 'ObjectId';
  if (val instanceof Date) return 'Date';
  if (Array.isArray(val)) return 'Array';
  if (typeof val === 'object') {
    if (val._bsontype === 'ObjectId') return 'ObjectId';
    if (val._bsontype === 'Long' || val._bsontype === 'Int32' || val._bsontype === 'Double' || val._bsontype === 'Decimal128') {
      return val._bsontype;
    }
    return 'Object';
  }
  if (typeof val === 'number') {
    return Number.isInteger(val) ? 'number(int)' : 'number(double)';
  }
  return typeof val;
}

function collectSchema(doc, prefix, map) {
  if (!doc || typeof doc !== 'object') return;
  for (const key of Object.keys(doc)) {
    const val = doc[key];
    const path = prefix ? `${prefix}.${key}` : key;
    const t = detectBsonType(val);
    if (!map[path]) map[path] = new Set();
    map[path].add(t);

    if (t === 'Object') {
      collectSchema(val, path, map);
    } else if (t === 'Array' && val.length > 0) {
      const elemTypes = new Set(val.map(detectBsonType));
      map[`${path}[]`] = map[`${path}[]`] || new Set();
      for (const et of elemTypes) map[`${path}[]`].add(et);
      const firstObj = val.find((x) => detectBsonType(x) === 'Object');
      if (firstObj) {
        collectSchema(firstObj, `${path}[]`, map);
      }
    }
  }
}

const collections = db.getCollectionNames().sort();
print(`=== LumosEvent MongoDB Audit (${collections.length} collections) ===`);

for (const name of collections) {
  const col = db.getCollection(name);
  const count = col.countDocuments();
  print(`\n--- Collection: ${name} (count: ${count}) ---`);
  if (count === 0) continue;

  const schemaMap = {};
  const docs = col.find().limit(50).toArray();
  for (const d of docs) {
    collectSchema(d, '', schemaMap);
  }

  for (const path of Object.keys(schemaMap).sort()) {
    print(`  ${path}: ${Array.from(schemaMap[path]).join(' | ')}`);
  }
}
