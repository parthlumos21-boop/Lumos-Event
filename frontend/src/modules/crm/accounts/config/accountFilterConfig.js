export const ACCOUNT_FILTER_CONFIG = [
  {
    id: 'account_info',
    label: 'Account Information',
    fields: [
      { key: 'owners', paramName: 'owners', label: 'Account Owner', type: 'multi-select', facetKey: 'owners' },
      { key: 'categories', paramName: 'categories', label: 'Account Category', type: 'multi-select', facetKey: 'categories' },
      { key: 'accountTypes', paramName: 'accountTypes', label: 'Account Type', type: 'multi-select', facetKey: 'accountTypes' },
      { key: 'sources', paramName: 'sources', label: 'Account Source', type: 'multi-select', facetKey: 'sources' },
      { key: 'industries', paramName: 'industries', label: 'Vertical / Industry', type: 'multi-select', facetKey: 'industries' },
      { key: 'states', paramName: 'states', label: 'State', type: 'multi-select', facetKey: 'states' },
      { key: 'cities', paramName: 'cities', label: 'City', type: 'multi-select', facetKey: 'cities' },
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
      }
    ]
  },
  {
    id: 'pipeline_status',
    label: 'Account Pipeline & Status',
    fields: [
      { key: 'stages', paramName: 'stages', label: 'Account Stage', type: 'multi-select', facetKey: 'stages', inlineOptions: true },
      { key: 'orderStatuses', paramName: 'orderStatuses', label: 'Order Status', type: 'multi-select', facetKey: 'orderStatuses' },
      { key: 'quotationStatuses', paramName: 'quotationStatuses', label: 'Quotation Status', type: 'multi-select', facetKey: 'quotationStatuses' }
    ]
  },
  {
    id: 'project_info',
    label: 'Project Information',
    fields: [
      { key: 'projectName', paramName: 'projectName', label: 'Project Name', type: 'text', placeholder: 'Search by project name...' },
      { key: 'productCategories', paramName: 'productCategories', label: 'Product Category', type: 'multi-select', facetKey: 'productCategories' },
      { key: 'projectLocations', paramName: 'projectLocations', label: 'Project Location', type: 'multi-select', facetKey: 'cities' },
      { key: 'consultants', paramName: 'consultants', label: 'Consultant Name', type: 'multi-select', facetKey: 'consultants' },
      { key: 'pmcNames', paramName: 'pmcNames', label: 'PMC Name', type: 'multi-select', facetKey: 'pmcNames' }
    ]
  },
  {
    id: 'commercial_info',
    label: 'Commercial Information',
    fields: [
      { key: 'poValue', minParam: 'poValueMin', maxParam: 'poValueMax', label: 'PO Value', type: 'numeric-range' },
      {
        key: 'poValueAvailability',
        paramName: 'poValueAvailability',
        label: 'PO Value Availability',
        type: 'availability',
        availabilityFacetKey: 'poValue',
        options: [
          { value: 'available', label: 'Available', countKey: 'available' },
          { value: 'not_available', label: 'Not Available', countKey: 'notAvailable' }
        ]
      }
    ]
  },
  {
    id: 'contact_activity',
    label: 'Contact & Activity',
    fields: [
      {
        key: 'mobileAvailability',
        paramName: 'mobileAvailability',
        label: 'Mobile Availability',
        type: 'availability',
        availabilityFacetKey: 'mobile',
        options: [
          { value: 'available', label: 'Available', countKey: 'available' },
          { value: 'not_available', label: 'Not Available', countKey: 'notAvailable' }
        ]
      },
      {
        key: 'emailAvailability',
        paramName: 'emailAvailability',
        label: 'Email Availability',
        type: 'availability',
        availabilityFacetKey: 'email',
        options: [
          { value: 'available', label: 'Available', countKey: 'available' },
          { value: 'not_available', label: 'Not Available', countKey: 'notAvailable' }
        ]
      },
      {
        key: 'remarkAvailability',
        paramName: 'remarkAvailability',
        label: 'Remark',
        type: 'availability',
        availabilityFacetKey: 'remark',
        options: [
          { value: 'has_remark', label: 'Has Remark', countKey: 'available' },
          { value: 'no_remark', label: 'No Remark', countKey: 'notAvailable' }
        ]
      },
      { key: 'ageing', minParam: 'ageingMin', maxParam: 'ageingMax', label: 'Account Ageing (Days)', type: 'numeric-range' }
    ]
  },
  {
    id: 'dates',
    label: 'Date Filters',
    fields: [
      { key: 'accountDate', fromParam: 'accountDateFrom', toParam: 'accountDateTo', label: 'Account Date', type: 'date-range' },
      { key: 'createdDate', fromParam: 'createdDateFrom', toParam: 'createdDateTo', label: 'Created Date', type: 'date-range' }
    ]
  }
];

export default ACCOUNT_FILTER_CONFIG;
