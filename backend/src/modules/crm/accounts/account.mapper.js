function mapAccountSummary(doc) {
  if (!doc) return null;
  return {
    _id: doc._id,
    accountNo: doc.accountNo,
    accountNumber: doc.accountNumber || (doc.accountNo ? String(doc.accountNo) : '-'),
    accountName: doc.accountName || doc.customerName || '-',
    customerName: doc.customerName || doc.accountName || '-',
    verticalName: doc.verticalName || '',
    accountOwner: doc.accountOwner || '-',
    accountSource: doc.accountSource || '',
    customerType: doc.customerType || '',
    industryType: doc.industryType || '',
    productCategory: doc.productCategory || doc.projectType || '',
    projectName: doc.projectName || '',
    state: doc.state || '',
    city: doc.city || '',
    contactPerson: doc.contactPerson || doc.contacts?.[0]?.name || '',
    contactMobile: doc.contactMobile || doc.contacts?.[0]?.mobile || '',
    contactEmail: doc.contactEmail || doc.contacts?.[0]?.email || '',
    status: doc.status || doc.stage || 'new',
    dealValue: doc.dealValue || 0,
    createdByName: doc.createdByName || '',
    createdByEmail: doc.createdByEmail || '',
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

module.exports = {
  mapAccountSummary
};
