export const DEAL_STATUS_OPTIONS = [
  { label: 'New', value: 'new' },
  { label: 'Priority-1', value: 'priority_1' },
  { label: 'Priority-2', value: 'priority_2' },
  { label: 'Follow-Up', value: 'follow_up' },
  { label: 'Technical Offer', value: 'technical_offer' },
  { label: 'Commercial Offer', value: 'commercial_offer' },
  { label: 'Quotation Sent', value: 'quotation_sent' },
  { label: 'Quote Revision', value: 'quote_revision' },
  { label: 'Not Quoted', value: 'not_quoted' },
  { label: 'Convert To PO', value: 'convert_to_po' },
  { label: 'Rejected', value: 'rejected' }
];

export const DEAL_REASON_FOR_LOST_OPTIONS = [
  'Intense Competition',
  'On Hold',
  'Payment Terms not matching',
  'Delivery not matching',
  'Budgetory Offer'
];

export const DEAL_CUSTOMER_CLASSIFICATION_OPTIONS = ['OLD', 'NEW'];

const DEAL_STATUS_MAP = Object.fromEntries(DEAL_STATUS_OPTIONS.map((o) => [o.value, o.label]));

export const getDealStatusLabel = (status) => {
  const key = String(status || 'new').toLowerCase();
  if (DEAL_STATUS_MAP[key]) return DEAL_STATUS_MAP[key];
  return String(status || 'New')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
};
