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

const accountSchema = new mongoose.Schema(
  {
    legacyId: { type: mongoose.Schema.Types.Mixed },
    accountNo: { type: Number, index: true },
    accountNumber: { type: String, trim: true, index: true },

    // Account Basic Details
    accountName: { type: String, required: true, trim: true },
    customerName: { type: String, trim: true },
    verticalName: { type: String, trim: true },
    accountOwner: { type: String, trim: true },
    accountOwnerEmail: { type: String, trim: true, lowercase: true },
    ownerUserId: { type: mongoose.Schema.Types.Mixed, index: true },

    accountCategory: { type: String, trim: true },
    accountSource: { type: String, trim: true },
    industryType: { type: String, trim: true },
    customerType: { type: String, trim: true },
    state: { type: String, trim: true },
    city: { type: String, trim: true },
    pincode: { type: String, trim: true },
    address: { type: String, trim: true },
    remark: { type: String, trim: true },
    accountDate: { type: Date },

    consultantName: { type: String, trim: true },
    inquiryRefNo: { type: String, trim: true },
    inquiryRefDate: { type: Date },

    // Project snapshot stored inside Account (does NOT create Deal)
    projectName: { type: String, trim: true },
    projectType: { type: String, trim: true },
    productCategory: { type: String, trim: true },
    dealDate: { type: Date },
    dealType: { type: String, trim: true },
    dealOwner: { type: String, trim: true },
    description: { type: String, trim: true },
    poValue: { type: Number, default: 0 },
    dealValue: { type: Number, default: 0 },
    pmcName: { type: String, trim: true },
    expectedClosureDate: { type: Date },
    probability: { type: Number, default: 0 },
    customerRefNo: { type: String, trim: true },
    customerRefDate: { type: Date },
    gstin: { type: String, trim: true },
    jobNo: { type: String, trim: true },
    quotationStatus: { type: String, trim: true },
    orderStatus: { type: String, trim: true },

    // Contacts
    contactPerson: { type: String, trim: true },
    designation: { type: String, trim: true },
    contactEmail: { type: String, trim: true, lowercase: true },
    contactMobile: { type: String, trim: true },
    secondaryPhone: { type: String, trim: true },
    contacts: [contactSubSchema],

    status: { type: String, default: 'new', trim: true, index: true },
    customerPriority: { type: String, default: 'Normal', trim: true },
    formType: { type: String, default: 'account' },
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose.Schema.Types.Mixed },

    // Immutable creator audit fields
    companyId: { type: mongoose.Schema.Types.Mixed, index: true },
    createdBy: { type: mongoose.Schema.Types.Mixed, index: true },
    createdByName: { type: String, trim: true },
    createdByEmail: { type: String, trim: true, lowercase: true }
  },
  {
    timestamps: true,
    strict: false // Preserve legacy Swati CRM fields seamlessly
  }
);

// Compound indexes for fast listing, search & RBAC filtering
accountSchema.index({ isDeleted: 1, createdAt: -1 });
accountSchema.index({ ownerUserId: 1, isDeleted: 1, createdAt: -1 });
accountSchema.index({ accountName: 'text', customerName: 'text', accountNumber: 'text', contactMobile: 'text' });

module.exports = mongoose.models.Lead || mongoose.model('Lead', accountSchema, 'leads');
