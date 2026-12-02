const CRMReminder = require('./reminder.model');
const CRMActivity = require('../activities/activity.model');
const { isAdminUser } = require('../shared/permissions');

async function createReminder(payload, user) {
  const reminder = await CRMReminder.create({
    entityType: payload.entityType,
    entityId: payload.entityId,
    title: String(payload.title).trim(),
    description: String(payload.description || '').trim(),
    remindAt: new Date(payload.remindAt),
    assignedToUserId: payload.assignedToUserId || user.id,
    assignedToName: String(payload.assignedToName || user.name || 'Staff User').trim(),
    status: 'Pending',
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  await CRMActivity.create({
    entityType: payload.entityType,
    entityId: payload.entityId,
    tab: 'system',
    title: 'Reminder Scheduled',
    notes: `Reminder "${reminder.title}" set for ${new Date(reminder.remindAt).toLocaleString()} (${reminder.assignedToName}).`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return reminder;
}

async function listReminders(query = {}, user) {
  const filter = {};
  if (query.entityType) filter.entityType = query.entityType;
  if (query.entityId) filter.entityId = query.entityId;
  if (query.status) filter.status = query.status;
  if (!isAdminUser(user) && !query.entityId) {
    filter.$or = [{ assignedToUserId: user.id }, { createdBy: user.id }];
  }

  return await CRMReminder.find(filter).sort({ remindAt: 1 }).limit(100).lean();
}

async function updateReminderStatus(id, status) {
  return await CRMReminder.findByIdAndUpdate(id, { status }, { new: true }).lean();
}

module.exports = {
  createReminder,
  listReminders,
  updateReminderStatus
};
