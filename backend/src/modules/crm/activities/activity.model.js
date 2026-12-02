const mongoose = require('mongoose');

const crmActivitySchema = new mongoose.Schema(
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
    tab: {
      type: String,
      enum: ['general', 'feedback', 'follow-up', 'system', 'mail'],
      default: 'general',
      index: true
    },
    title: { type: String, required: true, trim: true },
    notes: { type: String, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },

    // Follow-up fields when tab === 'follow-up'
    followUpDate: { type: Date },
    followUpStatus: { type: String, enum: ['Pending', 'Completed', 'Cancelled'], default: 'Pending' },
    assignedTo: { type: String, trim: true },

    // Immutable author audit
    createdBy: { type: mongoose.Schema.Types.Mixed },
    createdByName: { type: String, trim: true },
    createdByEmail: { type: String, trim: true, lowercase: true }
  },
  { timestamps: true }
);

crmActivitySchema.index({ entityType: 1, entityId: 1, createdAt: -1 });

module.exports =
  mongoose.models.CRMActivity ||
  mongoose.model('CRMActivity', crmActivitySchema, 'crm_activities');
