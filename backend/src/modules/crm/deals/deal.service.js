const Lead = require('../accounts/account.model');
const Deal = require('./deal.model');
const CRMActivity = require('../activities/activity.model');
const { buildOwnerScopeFilter, canAccessRecord } = require('../shared/permissions');
const { mapDealSummary } = require('./deal.mapper');

const LIST_PROJECTION = {
  dealNumber: 1,
  dealName: 1,
  title: 1,
  projectName: 1,
  customerName: 1,
  accountNumber: 1,
  linkedAccountName: 1,
  linkedAccountNumber: 1,
  dealOwner: 1,
  dealType: 1,
  productCategory: 1,
  dealValue: 1,
  amount: 1,
  value: 1,
  poValue: 1,
  probability: 1,
  status: 1,
  poConverted: 1,
  poNumber: 1,
  expectedClosureDate: 1,
  expectedCloseDate: 1,
  createdByName: 1,
  createdByEmail: 1,
  createdAt: 1,
  updatedAt: 1
};

function escapeRegex(val) {
  return String(val).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generateDealNumber() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `DL${dd}${mm}${rand}`;
}

async function resolveCanonicalAccount(sourceType, sourceId) {
  if (sourceType === 'lead') {
    return await Lead.findOne({ _id: sourceId, isDeleted: { $ne: true } }).lean();
  }
  if (sourceType === 'deal') {
    const sourceDeal = await Deal.findById(sourceId)
      .select({ sourceId: 1, accountId: 1, accountNumber: 1, linkedAccountNumber: 1 })
      .lean();
    if (!sourceDeal) return null;

    const orLookups = [];
    if (sourceDeal.sourceId) orLookups.push({ _id: sourceDeal.sourceId });
    if (sourceDeal.accountId) orLookups.push({ legacyId: sourceDeal.accountId });
    if (sourceDeal.accountNumber) {
      orLookups.push({ accountNumber: String(sourceDeal.accountNumber) });
      orLookups.push({ accountNo: Number(sourceDeal.accountNumber) || -1 });
    }
    if (orLookups.length === 0) return null;

    return await Lead.findOne({ isDeleted: { $ne: true }, $or: orLookups }).lean();
  }
  return null;
}

async function createDeal(payload, user) {
  const account = await resolveCanonicalAccount(payload.sourceType, payload.sourceId);
  if (!account) {
    const err = new Error('Linked Account not found for the selected customer.');
    err.statusCode = 404;
    throw err;
  }

  const dealNumber = generateDealNumber();
  const acctNoStr = account.accountNumber || (account.accountNo ? String(account.accountNo) : '');

  const primaryContact = {
    name: String(payload.contactPerson || '').trim(),
    designation: String(payload.designation || '').trim(),
    email: String(payload.contactEmail || '').trim().toLowerCase(),
    mobile: String(payload.contactMobile || '').trim(),
    secondaryPhone: String(payload.secondaryPhone || '').trim()
  };

  // Store only lightweight references to Account (never duplicate full Account document)
  const dealDoc = await Deal.create({
    dealNumber,
    dealName: String(payload.projectName).trim(),
    title: String(payload.projectName).trim(),

    accountId: account.legacyId || account._id,
    accountNumber: acctNoStr,
    linkedAccountName: account.accountName || account.customerName || '',
    linkedAccountNumber: acctNoStr,
    customerName: account.customerName || account.accountName || '',
    customerNumber: acctNoStr,
    sourceType: 'lead',
    sourceId: String(account._id),

    dealOwner: String(payload.dealOwner).trim(),
    dealOwnerEmail: String(payload.dealOwnerEmail || '').trim().toLowerCase(),
    ownerUserId: payload.ownerUserId || user.id,

    dealDate: new Date(payload.dealDate),
    projectName: String(payload.projectName).trim(),
    dealType: String(payload.dealType).trim(),
    description: String(payload.description || '').trim(),
    dealValue: Number(payload.dealValue) || 0,
    poValue: Number(payload.poValue) || 0,
    currency: 'INR',
    status: 'new',
    probability: Number(payload.probability) || 10,
    expectedClosureDate: new Date(payload.expectedClosureDate),
    productCategory: String(payload.productCategory).trim(),
    consultantName: String(payload.consultantName || account.consultantName || '').trim(),
    pmcName: String(payload.pmcName || '').trim(),
    address: String(payload.address || account.address || '').trim(),
    city: String(payload.city || account.city || '').trim(),
    state: String(payload.state || account.state || '').trim(),
    customerRefNo: String(payload.customerRefNo || '').trim(),
    customerRefDate: payload.customerRefDate ? new Date(payload.customerRefDate) : undefined,
    gstin: String(payload.gstin || account.gstin || '').trim(),
    jobNo: String(payload.jobNo || '').trim(),
    quotationStatus: String(payload.quotationStatus || '').trim(),
    orderStatus: String(payload.orderStatus || '').trim(),

    contactPerson: primaryContact.name,
    designation: primaryContact.designation,
    contactEmail: primaryContact.email,
    contactMobile: primaryContact.mobile,
    secondaryPhone: primaryContact.secondaryPhone,
    contacts: [primaryContact],

    // Immutable creator audit from authenticated user
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  await CRMActivity.create({
    entityType: 'deal',
    entityId: dealDoc._id,
    tab: 'system',
    title: 'Deal Created',
    notes: `Deal ${dealNumber} (${dealDoc.projectName}) created under Account ${acctNoStr || account.accountName}.`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return dealDoc;
}

async function listDeals(queryParams = {}, user, onlyMine = false) {
  const { search = '', stage = '', dealType = '', page = 1, limit = 15 } = queryParams;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 15));

  const andConditions = [];
  const scope = buildOwnerScopeFilter(user, onlyMine);
  if (Object.keys(scope).length > 0) andConditions.push(scope);

  if (stage && String(stage).trim()) {
    andConditions.push({ status: String(stage).trim() });
  }
  if (dealType && String(dealType).trim()) {
    andConditions.push({ dealType: String(dealType).trim() });
  }
  if (search && String(search).trim()) {
    const rx = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
    andConditions.push({
      $or: [
        { dealNumber: rx },
        { dealName: rx },
        { projectName: rx },
        { customerName: rx },
        { accountNumber: rx },
        { dealOwner: rx }
      ]
    });
  }

  const filter =
    andConditions.length === 0
      ? {}
      : andConditions.length === 1
      ? andConditions[0]
      : { $and: andConditions };

  const [total, items] = await Promise.all([
    Deal.countDocuments(filter),
    Deal.find(filter)
      .select(LIST_PROJECTION)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean()
  ]);

  return {
    items: items.map(mapDealSummary),
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1
    }
  };
}

async function getDealById(id, user) {
  const deal = await Deal.findById(id).lean();
  if (!deal) {
    const err = new Error('Deal not found.');
    err.statusCode = 404;
    throw err;
  }
  if (!canAccessRecord(deal, user)) {
    const err = new Error('Forbidden. You do not have access to this deal.');
    err.statusCode = 403;
    throw err;
  }

  let linkedAccount = null;
  if (deal.sourceId || deal.accountNumber) {
    const orLookups = [];
    if (deal.sourceId) orLookups.push({ _id: deal.sourceId });
    if (deal.accountNumber) orLookups.push({ accountNumber: String(deal.accountNumber) });
    if (orLookups.length > 0) {
      linkedAccount = await Lead.findOne({ isDeleted: { $ne: true }, $or: orLookups })
        .select({ accountNumber: 1, accountName: 1, customerName: 1, accountOwner: 1 })
        .lean();
    }
  }

  return { deal, linkedAccount };
}

async function updateDeal(id, payload, user) {
  const deal = await Deal.findById(id);
  if (!deal) {
    const err = new Error('Deal not found.');
    err.statusCode = 404;
    throw err;
  }
  if (!canAccessRecord(deal, user)) {
    const err = new Error('Forbidden.');
    err.statusCode = 403;
    throw err;
  }

  const blocked = new Set([
    '_id',
    'createdBy',
    'createdByName',
    'createdByEmail',
    'dealNumber',
    'sourceId',
    'accountId',
    'accountNumber',
    'stage'
  ]);

  for (const [k, v] of Object.entries(payload || {})) {
    if (!blocked.has(k) && v !== undefined) {
      deal[k] = v;
    }
  }

  await deal.save();

  await CRMActivity.create({
    entityType: 'deal',
    entityId: deal._id,
    tab: 'system',
    title: 'Deal Updated',
    notes: `Deal details updated by ${user.name || user.email}.`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return deal;
}

async function reassignDeal(id, { newOwnerName, newOwnerEmail, newOwnerUserId }, user) {
  const deal = await Deal.findById(id);
  if (!deal) {
    const err = new Error('Deal not found.');
    err.statusCode = 404;
    throw err;
  }
  if (!canAccessRecord(deal, user)) {
    const err = new Error('Forbidden.');
    err.statusCode = 403;
    throw err;
  }

  const prevOwner = deal.dealOwner || 'Unassigned';
  deal.dealOwner = String(newOwnerName || '').trim();
  deal.dealOwnerEmail = String(newOwnerEmail || '').trim().toLowerCase();
  if (newOwnerUserId) deal.ownerUserId = newOwnerUserId;

  // createdBy, createdByName, createdByEmail remain untouched
  await deal.save();

  await CRMActivity.create({
    entityType: 'deal',
    entityId: deal._id,
    tab: 'system',
    title: 'Deal Re-assigned',
    notes: `Owner changed from "${prevOwner}" to "${deal.dealOwner}".`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return deal;
}

async function convertToPO(id, { poNumber, poDate, poValue }, user) {
  const deal = await Deal.findById(id);
  if (!deal) {
    const err = new Error('Deal not found.');
    err.statusCode = 404;
    throw err;
  }
  if (!canAccessRecord(deal, user)) {
    const err = new Error('Forbidden.');
    err.statusCode = 403;
    throw err;
  }
  if (deal.poConverted) {
    const err = new Error(`Deal is already converted to PO (${deal.poNumber || 'N/A'}).`);
    err.statusCode = 409;
    throw err;
  }

  deal.poConverted = true;
  deal.poNumber = String(poNumber).trim();
  deal.poDate = poDate ? new Date(poDate) : new Date();
  if (poValue !== undefined && poValue !== null && poValue !== '') {
    deal.poValue = Number(poValue) || 0;
  }
  deal.status = 'po_converted';
  deal.poConvertedAt = new Date();
  deal.poConvertedBy = user.name || user.email;

  await deal.save();

  await CRMActivity.create({
    entityType: 'deal',
    entityId: deal._id,
    tab: 'system',
    title: 'Converted to PO',
    notes: `Deal converted to PO #${deal.poNumber} (Value: ₹${deal.poValue || 0}).`,
    createdBy: user.id,
    createdByName: user.name || 'Staff User',
    createdByEmail: user.email || ''
  });

  return deal;
}

module.exports = {
  createDeal,
  listDeals,
  getDealById,
  updateDeal,
  reassignDeal,
  convertToPO
};
