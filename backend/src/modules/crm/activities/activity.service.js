const CRMActivity = require('./activity.model');

async function createActivity(payload, user) {
  const { entityType, entityId, tab = 'general', title, notes, followUpDate, followUpStatus, assignedTo, metadata } = payload;

  return await CRMActivity.create({
    entityType,
    entityId,
    tab,
    title: String(title || `${tab.toUpperCase()} Note`).trim(),
    notes: String(notes || '').trim(),
    followUpDate: followUpDate ? new Date(followUpDate) : undefined,
    followUpStatus: followUpStatus || 'Pending',
    assignedTo: String(assignedTo || '').trim(),
    metadata: metadata || {},
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });
}

async function listActivities(entityType, entityId, tab) {
  const filter = { entityType, entityId };
  if (tab && tab !== 'all') {
    if (tab === 'recent') {
      filter.tab = { $in: ['general', 'feedback', 'follow-up', 'mail'] };
    } else {
      filter.tab = tab;
    }
  }
  return await CRMActivity.find(filter).sort({ createdAt: -1 }).limit(100).lean();
}

module.exports = {
  createActivity,
  listActivities
};
