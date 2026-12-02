export const VERTICAL_OPTIONS = [
  'Residential',
  'Commercial',
  'Hospitality',
  'Industrial',
  'Retail',
  'Healthcare',
  'Other'
];

export const ACCOUNT_SOURCE_OPTIONS = [
  'Direct Inquiry',
  'Architect Reference',
  'Interior Designer',
  'Builder / Developer',
  'PMC Consultant',
  'Website / QR Form',
  'Existing Client',
  'Other'
];

export const CUSTOMER_TYPE_OPTIONS = [
  'End Customer',
  'Builder / Developer',
  'Architect / Interior Designer',
  'PMC / Consultant',
  'System Integrator',
  'Corporate / Enterprise',
  'Other'
];

export const INDUSTRY_TYPE_OPTIONS = [
  'Real Estate & Construction',
  'Hospitality',
  'Corporate Offices',
  'Healthcare',
  'Education',
  'Manufacturing',
  'Retail',
  'Other'
];

export const DEAL_TYPE_OPTIONS = [
  'New Project',
  'Upgrade / Expansion',
  'AMC / Maintenance',
  'Supply Only',
  'Turnkey Automation'
];

export const PRODUCT_CATEGORY_OPTIONS = [
  'Lighting Automation',
  'Curtain & Blind Automation',
  'Home Theatre & Audio',
  'Security & Surveillance',
  'Climate Control / HVAC',
  'Networking & Wi-Fi',
  'Complete Smart Home / BMS'
];

export const STATE_OPTIONS = [
  'Gujarat',
  'Maharashtra',
  'Delhi',
  'Karnataka',
  'Rajasthan',
  'Telangana',
  'Tamil Nadu',
  'Madhya Pradesh',
  'Uttar Pradesh',
  'Other'
];

export const QUOTATION_STATUS_OPTIONS = [
  'Not Sent',
  'Quotation Sent',
  'Under Negotiation',
  'Approved',
  'Revised'
];

export const ORDER_STATUS_OPTIONS = [
  'Pending',
  'Order Received',
  'PO Converted',
  'On Hold',
  'Cancelled'
];

export const STAGE_META = {
  new: { label: 'New', badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  priority_1: { label: 'Priority 1', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  priority_2: { label: 'Priority 2', badge: 'bg-orange-50 text-orange-700 border-orange-200' },
  commercial_offer: { label: 'Commercial Offer', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  quotation_sent: { label: 'Quotation Sent', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  order_received: { label: 'Order Received', badge: 'bg-teal-50 text-teal-700 border-teal-200' },
  po_converted: { label: 'PO Converted', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  closed_lost: { label: 'Closed Lost', badge: 'bg-rose-50 text-rose-700 border-rose-200' }
};

export const TIMELINE_STAGES = [
  { key: 'new', label: 'New' },
  { key: 'priority_2', label: 'Priority' },
  { key: 'quotation_sent', label: 'Quotation Sent' },
  { key: 'order_received', label: 'Order Received' },
  { key: 'po_converted', label: 'PO Converted' }
];

export const ACCOUNT_TIMELINE_STAGES = [
  { key: 'new', label: 'New' },
  { key: 'commercial_offer', label: 'Commercial Offer' },
  { key: 'quotation_sent', label: 'Quotation Sent' },
  { key: 'order_received', label: 'Order Received' },
  { key: 'po_converted', label: 'PO Converted' }
];

export const formatCurrencyINR = (val) => {
  const num = Number(val) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
};

export const getStageInfo = (stage) =>
  STAGE_META[stage] || {
    label: stage || 'New',
    badge: 'bg-gray-100 text-gray-700 border-gray-200'
  };

export const formatCRMDate = (dStr) => {
  if (!dStr) return '-';
  const d = new Date(dStr);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};
