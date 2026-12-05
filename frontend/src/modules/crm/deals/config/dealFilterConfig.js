export const DEAL_FILTER_CONFIG = [
  {
    id: 'deal_info',
    label: 'Deal Information',
    fields: [
      { key: 'dealNumber', paramName: 'dealNumber', label: 'Deal Number', type: 'text', placeholder: 'Search deal no...' },
      { key: 'dealTypes', paramName: 'dealTypes', label: 'Deal Type', type: 'multi-select', facetKey: 'dealTypes' },
      { key: 'dealDate', fromParam: 'dealDateFrom', toParam: 'dealDateTo', label: 'Deal Date', type: 'date-range' },
      { key: 'projectName', paramName: 'projectName', label: 'Project Name', type: 'text', placeholder: 'Search project...' },
      { key: 'productCategories', paramName: 'productCategories', label: 'Product Category', type: 'multi-select', facetKey: 'productCategories' },
      { key: 'jobNo', paramName: 'jobNo', label: 'Job Number', type: 'text', placeholder: 'Search job no...' },
      { key: 'description', paramName: 'description', label: 'Deal Description', type: 'text', placeholder: 'Search description...' }
    ]
  },
  {
    id: 'account_contact',
    label: 'Account & Contact Information',
    fields: [
      { key: 'accountNames', paramName: 'accountNames', label: 'Account Name', type: 'multi-select', facetKey: 'accountNames' },
      { key: 'accountNumber', paramName: 'accountNumber', label: 'Account Number', type: 'text', placeholder: 'Search account no...' },
      { key: 'customerName', paramName: 'customerName', label: 'Customer Name', type: 'text', placeholder: 'Search customer...' },
      { key: 'contactPerson', paramName: 'contactPerson', label: 'Contact Name', type: 'text', placeholder: 'Search contact...' },
      { key: 'contactMobile', paramName: 'contactMobile', label: 'Mobile / Phone', type: 'text', placeholder: 'Search phone...' },
      { key: 'contactEmail', paramName: 'contactEmail', label: 'Email', type: 'text', placeholder: 'Search email...' },
      { key: 'secondaryPhone', paramName: 'secondaryPhone', label: 'Secondary Phone', type: 'text', placeholder: 'Search alt phone...' },
      { key: 'consultants', paramName: 'consultants', label: 'Consultant Name', type: 'multi-select', facetKey: 'consultants' }
    ]
  },
  {
    id: 'deal_ownership',
    label: 'Deal Ownership',
    fields: [
      { key: 'dealOwners', paramName: 'dealOwners', label: 'Deal Owner', type: 'multi-select', facetKey: 'dealOwners' },
      { key: 'addedBy', paramName: 'addedBy', label: 'Added By', type: 'multi-select', facetKey: 'addedBy' },
      { key: 'quotationOwnerName', paramName: 'quotationOwnerName', label: 'Quotation Owner Name', type: 'text', placeholder: 'Search quotation owner...' }
    ]
  },
  {
    id: 'deal_pipeline',
    label: 'Deal Pipeline & Status',
    fields: [
      { key: 'stages', paramName: 'stages', label: 'Deal Status / Stage', type: 'multi-select', facetKey: 'stages', inlineOptions: true },
      { key: 'quotationStatuses', paramName: 'quotationStatuses', label: 'Quotation Given Status', type: 'multi-select', facetKey: 'quotationStatuses' },
      { key: 'orderStatuses', paramName: 'orderStatuses', label: 'Order Received Status', type: 'multi-select', facetKey: 'orderStatuses' },
      { key: 'lostReasons', paramName: 'lostReasons', label: 'Lost Order Reason', type: 'multi-select', facetKey: 'lostReasons' }
    ]
  },
  {
    id: 'commercial_info',
    label: 'Commercial Information',
    fields: [
      { key: 'dealValue', minParam: 'dealValueMin', maxParam: 'dealValueMax', label: 'Deal Value', type: 'numeric-range' },
      { key: 'probability', minParam: 'probabilityMin', maxParam: 'probabilityMax', label: 'Probability (%)', type: 'numeric-range' },
      { key: 'poValue', minParam: 'poValueMin', maxParam: 'poValueMax', label: 'PO Value', type: 'numeric-range' },
      {
        key: 'gstinAvailability',
        paramName: 'gstinAvailability',
        label: 'GSTIN Availability',
        type: 'availability',
        availabilityFacetKey: 'gstin',
        options: [
          { value: 'available', label: 'Available', countKey: 'available' },
          { value: 'not_available', label: 'Not Available', countKey: 'notAvailable' }
        ]
      },
      { key: 'customerRefNo', paramName: 'customerRefNo', label: 'Customer Reference No.', type: 'text', placeholder: 'Search ref no...' }
    ]
  },
  {
    id: 'quotation_order',
    label: 'Quotation & Order Information',
    fields: [
      { key: 'quotationNumber', paramName: 'quotationNumber', label: 'Quotation Number', type: 'text', placeholder: 'Search quotation no...' }
    ]
  },
  {
    id: 'tracking_dates',
    label: 'Tracking & Dates',
    fields: [
      { key: 'createdDate', fromParam: 'createdDateFrom', toParam: 'createdDateTo', label: 'Created Date', type: 'date-range' },
      { key: 'ageing', minParam: 'ageingMin', maxParam: 'ageingMax', label: 'Aging (Days)', type: 'numeric-range' }
    ]
  }
];

export default DEAL_FILTER_CONFIG;
