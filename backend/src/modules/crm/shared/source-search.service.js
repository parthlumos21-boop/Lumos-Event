const Lead = require('../accounts/account.model');
const Deal = require('../deals/deal.model');
const { buildOwnerScopeFilter } = require('./permissions');

function escapeRegex(val) {
  return String(val).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Search existing customers across `leads` and `deals` with O(1) Map deduplication.
 * Returns normalized records with prefill data for Deal creation.
 */
async function searchExistingCustomers(q = '', user) {
  const scope = buildOwnerScopeFilter(user, false);
  const trimmed = String(q || '').trim();
  const rx = trimmed ? { $regex: escapeRegex(trimmed), $options: 'i' } : null;

  const leadFilter = {
    isDeleted: { $ne: true },
    ...scope,
    ...(rx
      ? {
          $or: [
            { accountName: rx },
            { customerName: rx },
            { accountNumber: rx },
            { projectName: rx },
            { contactMobile: rx }
          ]
        }
      : {})
  };

  const dealFilter = {
    ...scope,
    ...(rx
      ? {
          $or: [
            { dealNumber: rx },
            { dealName: rx },
            { projectName: rx },
            { customerName: rx },
            { accountNumber: rx }
          ]
        }
      : {})
  };

  const [leads, deals] = await Promise.all([
    Lead.find(leadFilter).sort({ createdAt: -1 }).limit(15).lean(),
    Deal.find(dealFilter).sort({ createdAt: -1 }).limit(15).lean()
  ]);

  const results = [];
  const seenAccountKeys = new Set();

  for (const lead of leads) {
    const acctNo = lead.accountNumber || (lead.accountNo ? String(lead.accountNo) : '');
    const dedupeKey = acctNo || String(lead._id);
    seenAccountKeys.add(dedupeKey);

    results.push({
      sourceType: 'lead',
      sourceId: String(lead._id),
      accountNumber: acctNo || '-',
      accountName: lead.accountName || lead.customerName || '-',
      customerName: lead.customerName || lead.accountName || '-',
      customerOwner: lead.accountOwner || '-',
      projectName: lead.projectName || '-',
      dealNumber: null,
      customerCategory: lead.customerType || lead.verticalName || '-',
      customerStatus: lead.status || lead.stage || 'new',
      prefill: {
        customerName: lead.customerName || lead.accountName || '',
        customerOwner: lead.accountOwner || '',
        address: lead.address || '',
        city: lead.city || '',
        state: lead.state || '',
        customerCategory: lead.customerType || lead.verticalName || '',
        customerStatus: lead.status || lead.stage || 'new',
        productCategory: lead.productCategory || lead.projectType || '',
        industryType: lead.industryType || '',
        gstin: lead.gstin || '',
        consultantName: lead.consultantName || '',
        pmcName: lead.pmcName || '',
        projectName: lead.projectName || '',
        dealType: lead.dealType || '',
        dealOwner: lead.dealOwner || lead.accountOwner || '',
        contactPerson: lead.contactPerson || lead.contacts?.[0]?.name || '',
        designation: lead.designation || lead.contacts?.[0]?.designation || '',
        contactEmail: lead.contactEmail || lead.contacts?.[0]?.email || '',
        contactMobile: lead.contactMobile || lead.contacts?.[0]?.mobile || '',
        secondaryPhone: lead.secondaryPhone || lead.contacts?.[0]?.secondaryPhone || ''
      }
    });
  }

  for (const deal of deals) {
    const acctNo = deal.accountNumber || deal.linkedAccountNumber || '';
    if (acctNo && seenAccountKeys.has(acctNo)) {
      continue; // Avoid duplicate account entries across leads & deals
    }
    if (acctNo) seenAccountKeys.add(acctNo);

    results.push({
      sourceType: 'deal',
      sourceId: String(deal._id),
      accountNumber: acctNo || '-',
      accountName: deal.linkedAccountName || deal.customerName || '-',
      customerName: deal.customerName || deal.linkedAccountName || '-',
      customerOwner: deal.dealOwner || '-',
      projectName: deal.projectName || deal.dealName || '-',
      dealNumber: deal.dealNumber || '-',
      customerCategory: deal.dealType || '-',
      customerStatus: deal.status || deal.stage || 'new',
      prefill: {
        customerName: deal.customerName || deal.linkedAccountName || '',
        customerOwner: deal.dealOwner || '',
        address: deal.address || '',
        city: deal.city || '',
        state: deal.state || '',
        customerCategory: deal.dealType || '',
        customerStatus: deal.status || deal.stage || 'new',
        productCategory: deal.productCategory || '',
        industryType: '',
        gstin: deal.gstin || '',
        consultantName: deal.consultantName || '',
        pmcName: deal.pmcName || '',
        projectName: deal.projectName || deal.dealName || '',
        dealType: deal.dealType || '',
        dealOwner: deal.dealOwner || '',
        contactPerson: deal.contactPerson || deal.contacts?.[0]?.name || '',
        designation: deal.designation || deal.contacts?.[0]?.designation || '',
        contactEmail: deal.contactEmail || deal.contacts?.[0]?.email || '',
        contactMobile: deal.contactMobile || deal.contacts?.[0]?.mobile || '',
        secondaryPhone: deal.secondaryPhone || deal.contacts?.[0]?.secondaryPhone || ''
      }
    });
  }

  return results;
}

module.exports = {
  searchExistingCustomers
};
