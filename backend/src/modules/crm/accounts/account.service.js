const Lead = require('./account.model');
const Deal = require('../deals/deal.model');
const CRMQuotation = require('../quotations/quotation.model');
const CRMActivity = require('../activities/activity.model');
const { buildOwnerScopeFilter, canAccessRecord } = require('../shared/permissions');
const { mapAccountSummary } = require('./account.mapper');

const LIST_PROJECTION = {
  accountNo: 1,
  accountNumber: 1,
  accountName: 1,
  customerName: 1,
  verticalName: 1,
  accountOwner: 1,
  accountSource: 1,
  customerType: 1,
  industryType: 1,
  productCategory: 1,
  projectType: 1,
  projectName: 1,
  state: 1,
  city: 1,
  contactPerson: 1,
  contactMobile: 1,
  contactEmail: 1,
  contacts: 1,
  status: 1,
  dealValue: 1,
  createdByName: 1,
  createdByEmail: 1,
  createdAt: 1,
  updatedAt: 1
};

async function generateNextAccountNo() {
  const latest = await Lead.findOne({ accountNo: { $exists: true, $ne: null } })
    .sort({ accountNo: -1 })
    .select({ accountNo: 1 })
    .lean();
  return latest && Number.isFinite(latest.accountNo) ? latest.accountNo + 1 : 1001;
}

function escapeRegex(val) {
  return String(val).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function createAccount(payload, user) {
  const nextNo = await generateNextAccountNo();
  const accountNumber = String(nextNo);

  const primaryContact = {
    name: String(payload.contactPerson || '').trim(),
    designation: String(payload.designation || '').trim(),
    email: String(payload.contactEmail || '').trim().toLowerCase(),
    mobile: String(payload.contactMobile || '').trim(),
    secondaryPhone: String(payload.secondaryPhone || '').trim()
  };

  const accountDoc = await Lead.create({
    accountNo: nextNo,
    accountNumber,
    accountName: String(payload.accountName).trim(),
    customerName: String(payload.customerName || payload.accountName).trim(),
    verticalName: String(payload.verticalName).trim(),
    accountOwner: String(payload.accountOwner).trim(),
    accountOwnerEmail: String(payload.accountOwnerEmail || '').trim().toLowerCase(),
    ownerUserId: payload.ownerUserId || user.id,
    state: String(payload.state).trim(),
    city: String(payload.city || '').trim(),
    address: String(payload.address || '').trim(),
    remark: String(payload.remark || '').trim(),
    accountDate: new Date(payload.accountDate),
    accountSource: String(payload.accountSource).trim(),
    consultantName: String(payload.consultantName || '').trim(),
    customerType: String(payload.customerType).trim(),
    inquiryRefNo: String(payload.inquiryRefNo || '').trim(),
    inquiryRefDate: payload.inquiryRefDate ? new Date(payload.inquiryRefDate) : undefined,
    industryType: String(payload.industryType).trim(),
    accountCategory: String(payload.accountCategory || payload.verticalName || '').trim(),

    // Project details stored inside Lead document (no Deal created)
    dealDate: new Date(payload.dealDate),
    projectName: String(payload.projectName).trim(),
    projectType: String(payload.productCategory).trim(),
    productCategory: String(payload.productCategory).trim(),
    description: String(payload.description || '').trim(),
    poValue: Number(payload.poValue) || 0,
    dealValue: Number(payload.dealValue) || 0,
    customerRefNo: String(payload.customerRefNo || '').trim(),
    customerRefDate: payload.customerRefDate ? new Date(payload.customerRefDate) : undefined,
    quotationStatus: String(payload.quotationStatus || '').trim(),
    orderStatus: String(payload.orderStatus || '').trim(),
    dealType: String(payload.dealType).trim(),
    dealOwner: String(payload.dealOwner).trim(),
    pmcName: String(payload.pmcName || '').trim(),
    expectedClosureDate: new Date(payload.expectedClosureDate),
    probability: Number(payload.probability) || 0,
    gstin: String(payload.gstin || '').trim(),
    jobNo: String(payload.jobNo || '').trim(),

    contactPerson: primaryContact.name,
    designation: primaryContact.designation,
    contactEmail: primaryContact.email,
    contactMobile: primaryContact.mobile,
    secondaryPhone: primaryContact.secondaryPhone,
    contacts: [primaryContact],

    status: 'new',
    formType: 'account',
    isDeleted: false,

    // Immutable creator audit from authenticated user
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  await CRMActivity.create({
    entityType: 'account',
    entityId: accountDoc._id,
    tab: 'system',
    title: 'Account Created',
    notes: `Account ${accountNumber} (${accountDoc.accountName}) created.`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return accountDoc;
}

async function listAccounts(queryParams = {}, user, onlyMine = false) {
  const { search = '', state = '', stage = '', page = 1, limit = 15 } = queryParams;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

  const andConditions = [{ isDeleted: { $ne: true } }];
  const scope = buildOwnerScopeFilter(user, onlyMine);
  if (Object.keys(scope).length > 0) andConditions.push(scope);

  if (state && String(state).trim()) {
    andConditions.push({ state: String(state).trim() });
  }
  if (stage && String(stage).trim()) {
    andConditions.push({ status: String(stage).trim() });
  }
  if (search && String(search).trim()) {
    const rx = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
    andConditions.push({
      $or: [
        { accountName: rx },
        { customerName: rx },
        { accountNumber: rx },
        { contactMobile: rx },
        { projectName: rx },
        { accountOwner: rx }
      ]
    });
  }

  const filter = andConditions.length === 1 ? andConditions[0] : { $and: andConditions };

  const [total, items] = await Promise.all([
    Lead.countDocuments(filter),
    Lead.find(filter)
      .select(LIST_PROJECTION)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean()
  ]);

  return {
    items: items.map(mapAccountSummary),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1
    }
  };
}

async function getAccountById(id, user) {
  const account = await Lead.findOne({ _id: id, isDeleted: { $ne: true } }).lean();
  if (!account) {
    const err = new Error('Account not found.');
    err.statusCode = 404;
    throw err;
  }
  if (!canAccessRecord(account, user)) {
    const err = new Error('Forbidden. You do not have access to this account.');
    err.statusCode = 403;
    throw err;
  }

  const linkedDeals = await Deal.find({
    $or: [{ sourceId: String(account._id) }, { accountNumber: account.accountNumber }]
  })
    .select({ dealNumber: 1, dealName: 1, projectName: 1, status: 1, dealValue: 1, createdAt: 1 })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  return { account, linkedDeals };
}

async function updateAccount(id, payload, user) {
  const account = await Lead.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!account) {
    const err = new Error('Account not found.');
    err.statusCode = 404;
    throw err;
  }
  if (!canAccessRecord(account, user)) {
    const err = new Error('Forbidden.');
    err.statusCode = 403;
    throw err;
  }

  // Never allow overwriting immutable creator fields or accountNumber
  const blocked = new Set([
    '_id',
    'createdBy',
    'createdByName',
    'createdByEmail',
    'accountNo',
    'accountNumber',
    'isDeleted',
    'stage'
  ]);

  for (const [k, v] of Object.entries(payload || {})) {
    if (!blocked.has(k) && v !== undefined) {
      account[k] = v;
    }
  }

  await account.save();

  await CRMActivity.create({
    entityType: 'account',
    entityId: account._id,
    tab: 'system',
    title: 'Account Updated',
    notes: `Account details updated by ${user.name || user.email}.`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return account;
}

async function reassignAccount(id, { newOwnerName, newOwnerEmail, newOwnerUserId }, user) {
  const account = await Lead.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!account) {
    const err = new Error('Account not found.');
    err.statusCode = 404;
    throw err;
  }
  if (!canAccessRecord(account, user)) {
    const err = new Error('Forbidden.');
    err.statusCode = 403;
    throw err;
  }

  const prevOwner = account.accountOwner || 'Unassigned';
  account.accountOwner = String(newOwnerName || '').trim();
  account.accountOwnerEmail = String(newOwnerEmail || '').trim().toLowerCase();
  if (newOwnerUserId) account.ownerUserId = newOwnerUserId;

  // createdBy, createdByName, createdByEmail remain untouched
  await account.save();

  await CRMActivity.create({
    entityType: 'account',
    entityId: account._id,
    tab: 'system',
    title: 'Account Re-assigned',
    notes: `Owner changed from "${prevOwner}" to "${account.accountOwner}".`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return account;
}

async function deleteAccountAdminOnly(id, user) {
  const account = await Lead.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!account) {
    const err = new Error('Account not found.');
    err.statusCode = 404;
    throw err;
  }

  const [dealCount, quoteCount] = await Promise.all([
    Deal.countDocuments({
      $or: [{ sourceId: String(account._id) }, { accountNumber: account.accountNumber }]
    }),
    CRMQuotation.countDocuments({ entityType: 'account', entityId: account._id })
  ]);

  if (dealCount > 0 || quoteCount > 0) {
    const err = new Error(
      `Cannot delete account: ${dealCount} linked deal(s) and ${quoteCount} quotation(s) exist.`
    );
    err.statusCode = 409;
    throw err;
  }

  account.isDeleted = true;
  account.deletedAt = new Date();
  account.deletedBy = user.id;
  await account.save();

  await CRMActivity.create({
    entityType: 'account',
    entityId: account._id,
    tab: 'system',
    title: 'Account Deleted',
    notes: `Account soft-deleted by admin ${user.name || user.email}.`,
    createdBy: user.id,
    createdByName: user.name || 'Admin',
    createdByEmail: user.email || ''
  });

  return { deleted: true, id: account._id };
}

module.exports = {
  createAccount,
  listAccounts,
  getAccountById,
  updateAccount,
  reassignAccount,
  deleteAccountAdminOnly
};
