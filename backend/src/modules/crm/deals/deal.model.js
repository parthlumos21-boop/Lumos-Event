const mongoose = require('mongoose');

const contactSubSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    designation: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    mobile: { type: String, trim: true },
    secondaryPhone: { type: String, trim: true }
  },
  { _id: false }
);

const dealSchema = new mongoose.Schema(
  {
    legacyId: { type: mongoose.Schema.Types.Mixed },
    dealNumber: { type: String, trim: true, index: true },
    dealName: { type: String, required: true, trim: true },
    title: { type: String, trim: true },

    // Lightweight link to canonical Account in `leads`
    accountId: { type: mongoose.Schema.Types.Mixed, index: true },
    accountNumber: { type: String, trim: true, index: true },
    linkedAccountName: { type: String, trim: true },
    linkedAccountNumber: { type: String, trim: true },
    customerName: { type: String, trim: true },
    customerNumber: { type: String, trim: true },
    sourceType: { type: String, default: 'lead' },
    sourceId: { type: String, trim: true },

    // Ownership
    dealOwner: { type: String, trim: true },
    dealOwnerEmail: { type: String, trim: true, lowercase: true },
    ownerUserId: { type: mongoose.Schema.Types.Mixed, index: true },

    // Project & Commercial Details
    dealDate: { type: Date },
    projectName: { type: String, trim: true },
    dealType: { type: String, trim: true },
    description: { type: String, trim: true },
    dealValue: { type: Number, default: 0 },
    poValue: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
    status: { type: String, default: 'new', trim: true, index: true },
    probability: { type: Number, default: 10 },
    expectedClosureDate: { type: Date },
    productCategory: { type: String, trim: true },
    consultantName: { type: String, trim: true },
    pmcName: { type: String, trim: true },
    address: { type: String, trim: true },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    customerRefNo: { type: String, trim: true },
    customerRefDate: { type: Date },
    gstin: { type: String, trim: true },
    jobNo: { type: String, trim: true },
    quotationStatus: { type: String, trim: true },
    orderStatus: { type: String, trim: true },

    // PO Conversion metadata
    poConverted: { type: Boolean, default: false, index: true },
    poNumber: { type: String, trim: true },
    poDate: { type: Date },
    poConvertedAt: { type: Date },
    poConvertedBy: { type: String, trim: true },

    // Contacts
    contactPerson: { type: String, trim: true },
    designation: { type: String, trim: true },
    contactEmail: { type: String, trim: true, lowercase: true },
    contactMobile: { type: String, trim: true },
    secondaryPhone: { type: String, trim: true },
    contacts: [contactSubSchema],

    // Immutable creator audit fields
    companyId: { type: mongoose.Schema.Types.Mixed, index: true },
    createdBy: { type: mongoose.Schema.Types.Mixed, index: true },
    createdByName: { type: String, trim: true },
    createdByEmail: { type: String, trim: true, lowercase: true }
  },
  {
    timestamps: true,
    strict: false // Preserve legacy Swati CRM fields & nested `data`
  }
);

dealSchema.index({ ownerUserId: 1, createdAt: -1 });
dealSchema.index({ accountId: 1, createdAt: -1 });
dealSchema.index({ dealName: 'text', dealNumber: 'text', customerName: 'text', projectName: 'text' });

module.exports = mongoose.models.Deal || mongoose.model('Deal', dealSchema, 'deals');
