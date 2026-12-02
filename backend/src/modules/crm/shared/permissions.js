const mongoose = require('mongoose');

const isAdminUser = (user) => user && user.role === 'admin';

/**
 * Build MongoDB ownership filter for "my" or scoped queries in O(1).
 */
function buildOwnerScopeFilter(user, onlyMine = false) {
  if (!user) return { _id: null };

  // Admins see all in global search, or only theirs when `onlyMine` is true
  if (isAdminUser(user) && !onlyMine) {
    return {};
  }

  const userIdStr = String(user.id || user._id || '');
  const orConditions = [{ ownerUserId: userIdStr }, { createdBy: userIdStr }];

  if (mongoose.Types.ObjectId.isValid(userIdStr)) {
    const objId = new mongoose.Types.ObjectId(userIdStr);
    orConditions.push({ ownerUserId: objId }, { createdBy: objId });
  }
  if (user.email) {
    orConditions.push(
      { createdByEmail: user.email },
      { accountOwnerEmail: user.email },
      { dealOwnerEmail: user.email }
    );
  }

  return { $or: orConditions };
}

function canAccessRecord(record, user) {
  if (!record || !user) return false;
  if (isAdminUser(user)) return true;

  const uid = String(user.id || user._id || '');
  const email = String(user.email || '').toLowerCase();

  return (
    String(record.ownerUserId || '') === uid ||
    String(record.createdBy || '') === uid ||
    (email && String(record.createdByEmail || '').toLowerCase() === email) ||
    (email && String(record.accountOwnerEmail || '').toLowerCase() === email) ||
    (email && String(record.dealOwnerEmail || '').toLowerCase() === email)
  );
}

module.exports = {
  isAdminUser,
  buildOwnerScopeFilter,
  canAccessRecord
};
