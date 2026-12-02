const mongoose = require('mongoose');

const quotationItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    quantity: { type: Number, default: 1, min: 1 },
    unitPrice: { type: Number, default: 0, min: 0 },
    amount: { type: Number, default: 0, min: 0 }
  },
  { _id: false }
);

const crmQuotationSchema = new mongoose.Schema(
  {
    quotationNumber: { type: String, required: true, unique: true, index: true },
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
    customerName: { type: String, trim: true },
    projectName: { type: String, trim: true },
    items: [quotationItemSchema],
    subTotal: { type: Number, default: 0 },
    taxPercent: { type: Number, default: 18 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    validUntil: { type: Date },
    notes: { type: String, trim: true },
    status: {
      type: String,
      enum: ['Draft', 'Sent', 'Approved', 'Rejected'],
      default: 'Sent'
    },
    createdBy: { type: mongoose.Schema.Types.Mixed },
    createdByName: { type: String, trim: true },
    createdByEmail: { type: String, trim: true, lowercase: true }
  },
  { timestamps: true }
);

crmQuotationSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });

module.exports =
  mongoose.models.CRMQuotation ||
  mongoose.model('CRMQuotation', crmQuotationSchema, 'crm_quotations');
