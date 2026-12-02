function mapDealSummary(doc) {
  if (!doc) return null;
  return {
    _id: doc._id,
    dealNumber: doc.dealNumber || '-',
    dealName: doc.dealName || doc.projectName || doc.title || '-',
    projectName: doc.projectName || doc.dealName || '-',
    customerName: doc.customerName || doc.linkedAccountName || '-',
    accountNumber: doc.accountNumber || doc.linkedAccountNumber || '',
    dealOwner: doc.dealOwner || '-',
    dealType: doc.dealType || '',
    productCategory: doc.productCategory || '',
    dealValue: doc.dealValue ?? doc.amount ?? doc.value ?? 0,
    poValue: doc.poValue || 0,
    probability: doc.probability ?? 0,
    status: doc.status || doc.stage || 'new',
    poConverted: Boolean(doc.poConverted),
    poNumber: doc.poNumber || '',
    expectedClosureDate: doc.expectedClosureDate || doc.expectedCloseDate,
    createdByName: doc.createdByName || '',
    createdByEmail: doc.createdByEmail || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

module.exports = {
  mapDealSummary
};
