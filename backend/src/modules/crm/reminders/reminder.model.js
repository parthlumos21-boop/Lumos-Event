const mongoose = require('mongoose');

const crmReminderSchema = new mongoose.Schema(
  {
    entityType: {
      type: String,
      enum: ['account', 'deal'],
      required: true,
      index: true
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    remindAt: { type: Date, required: true, index: true },
    assignedToUserId: { type: mongoose.Schema.Types.Mixed, index: true },
    assignedToName: { type: String, trim: true },
    status: {
      type: String,
      enum: ['Pending', 'Completed', 'Dismissed'],
      default: 'Pending',
      index: true
    },
    createdBy: { type: mongoose.Schema.Types.Mixed },
    createdByName: { type: String, trim: true },
    createdByEmail: { type: String, trim: true, lowercase: true }
  },
  { timestamps: true }
);

crmReminderSchema.index({ entityType: 1, entityId: 1, remindAt: 1 });

module.exports =
  mongoose.models.CRMReminder ||
  mongoose.model('CRMReminder', crmReminderSchema, 'crm_reminders');
