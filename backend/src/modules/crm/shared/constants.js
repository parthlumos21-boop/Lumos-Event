const CRM_STAGES = [
  'new',
  'priority_1',
  'priority_2',
  'quotation_sent',
  'order_received',
  'po_converted',
  'closed_lost'
];

const STAGE_LABELS = {
  new: 'New',
  priority_1: 'Priority 1',
  priority_2: 'Priority 2',
  quotation_sent: 'Quotation Sent',
  order_received: 'Order Received',
  po_converted: 'PO Converted',
  closed_lost: 'Closed Lost'
};

const ACTIVITY_TABS = ['general', 'feedback', 'follow-up', 'system', 'mail'];

const VERTICAL_OPTIONS = [
  'Residential',
  'Commercial',
  'Hospitality',
  'Industrial',
  'Retail',
  'Healthcare',
  'Other'
];

const ACCOUNT_SOURCE_OPTIONS = [
  'Direct Inquiry',
  'Architect Reference',
  'Interior Designer',
  'Builder / Developer',
  'PMC Consultant',
  'Website / QR Form',
  'Existing Client',
  'Other'
];

const CUSTOMER_TYPE_OPTIONS = [
  'End Customer',
  'Builder / Developer',
  'Architect / Interior Designer',
  'PMC / Consultant',
  'System Integrator',
  'Corporate / Enterprise',
  'Other'
];

const INDUSTRY_TYPE_OPTIONS = [
  'Real Estate & Construction',
  'Hospitality',
  'Corporate Offices',
  'Healthcare',
  'Education',
  'Manufacturing',
  'Retail',
  'Other'
];

const DEAL_TYPE_OPTIONS = [
  'New Project',
  'Upgrade / Expansion',
  'AMC / Maintenance',
  'Supply Only',
  'Turnkey Automation'
];

const PRODUCT_CATEGORY_OPTIONS = [
  'Lighting Automation',
  'Curtain & Blind Automation',
  'Home Theatre & Audio',
  'Security & Surveillance',
  'Climate Control / HVAC',
  'Networking & Wi-Fi',
  'Complete Smart Home / BMS'
];

module.exports = {
  CRM_STAGES,
  STAGE_LABELS,
  ACTIVITY_TABS,
  VERTICAL_OPTIONS,
  ACCOUNT_SOURCE_OPTIONS,
  CUSTOMER_TYPE_OPTIONS,
  INDUSTRY_TYPE_OPTIONS,
  DEAL_TYPE_OPTIONS,
  PRODUCT_CATEGORY_OPTIONS
};
