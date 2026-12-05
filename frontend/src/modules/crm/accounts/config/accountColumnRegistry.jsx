import React from 'react';
import { MessageSquare } from 'lucide-react';
import { formatCRMDate, formatCurrencyINR, getStageInfo } from '../../shared/constants/crmOptions';

export const ACCOUNT_COLUMN_GROUPS = [
  {
    id: 'account',
    label: 'Account Information',
    keys: [
      'accountNumber',
      'accountName',
      'verticalName',
      'accountOwner',
      'accountDate',
      'accountSource',
      'customerName',
      'consultantName',
      'customerType',
      'inquiryRefNo',
      'inquiryRefDate',
      'industryType',
      'remark'
    ]
  },
  {
    id: 'project',
    label: 'Project Details',
    keys: [
      'dealDate',
      'projectName',
      'dealType',
      'dealOwner',
      'expectedClosureDate',
      'productCategory',
      'pmcName',
      'jobNo',
      'quotationStatus',
      'orderStatus',
      'description'
    ]
  },
  {
    id: 'contact',
    label: 'Contact Information',
    keys: ['contactMobile', 'contactEmail']
  },
  {
    id: 'location',
    label: 'Location Information',
    keys: ['state', 'city', 'address']
  },
  {
    id: 'commercial',
    label: 'Commercial Information',
    keys: ['dealValue', 'poValue', 'probability', 'customerRefNo', 'customerRefDate', 'gstin']
  },
  {
    id: 'system',
    label: 'System Information',
    keys: ['createdAt', 'status', 'actions']
  }
];

export const ACCOUNT_VIEW_TEMPLATES = [
  {
    id: 'default',
    label: 'Default View',
    keys: ['accountNumber', 'accountName', 'accountOwner', 'projectName', 'contactMobile', 'poValue', 'status', 'createdAt', 'remark', 'actions']
  },
  {
    id: 'sales',
    label: 'Sales View',
    keys: ['accountNumber', 'accountName', 'accountOwner', 'customerName', 'projectName', 'dealType', 'dealValue', 'probability', 'expectedClosureDate', 'status', 'actions']
  },
  {
    id: 'project',
    label: 'Project View',
    keys: ['accountNumber', 'accountName', 'projectName', 'productCategory', 'dealOwner', 'pmcName', 'consultantName', 'city', 'jobNo', 'description', 'status', 'actions']
  },
  {
    id: 'commercial',
    label: 'Commercial View',
    keys: ['accountNumber', 'accountName', 'projectName', 'customerRefNo', 'customerRefDate', 'dealValue', 'poValue', 'gstin', 'quotationStatus', 'orderStatus', 'actions']
  },
  {
    id: 'overview',
    label: 'Account Overview',
    keys: ['accountNumber', 'accountName', 'verticalName', 'accountOwner', 'customerType', 'accountSource', 'state', 'city', 'accountDate', 'remark', 'actions']
  }
];

export function buildAccountColumnRegistry({ onViewAccount, onAddRemark } = {}) {
  return [
    {
      key: 'accountNumber',
      label: 'Account Number',
      defaultVisible: true,
      required: true,
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewAccount?.(row._id);
          }}
          className="px-2.5 py-1 rounded-md bg-[#31747d] text-white hover:bg-[#275e65] font-mono font-bold text-[11px] transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
        >
          {row.accountNumber || '-'}
        </button>
      )
    },
    {
      key: 'accountName',
      label: 'Account Name',
      defaultVisible: true,
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewAccount?.(row._id);
          }}
          className="font-semibold text-gray-900 hover:text-[#31747d] text-left cursor-pointer transition-colors"
        >
          {row.accountName || row.customerName || '-'}
        </button>
      )
    },
    { key: 'accountOwner', label: 'Owner', defaultVisible: true },
    { key: 'verticalName', label: 'Vertical Name', defaultVisible: false },
    { key: 'accountSource', label: 'Account Source', defaultVisible: false },
    { key: 'customerName', label: 'Customer Name', defaultVisible: false },
    { key: 'consultantName', label: 'Consultant / AR Name', defaultVisible: false },
    { key: 'customerType', label: 'Customer Type', defaultVisible: false },
    { key: 'industryType', label: 'Industry Type', defaultVisible: false },
    { key: 'inquiryRefNo', label: 'Inquiry Ref No.', defaultVisible: false },
    {
      key: 'inquiryRefDate',
      label: 'Inquiry Ref Date',
      defaultVisible: false,
      render: (row) => formatCRMDate(row.inquiryRefDate)
    },
    {
      key: 'accountDate',
      label: 'Account Date',
      defaultVisible: false,
      render: (row) => formatCRMDate(row.accountDate)
    },
    {
      key: 'projectName',
      label: 'Project',
      defaultVisible: true,
      render: (row) => <span className="text-gray-800">{row.projectName || '-'}</span>
    },
    {
      key: 'dealDate',
      label: 'Deal Date',
      defaultVisible: false,
      render: (row) => formatCRMDate(row.dealDate)
    },
    { key: 'dealType', label: 'Deal Type', defaultVisible: false },
    { key: 'dealOwner', label: 'Deal Owner', defaultVisible: false },
    { key: 'productCategory', label: 'Product Category', defaultVisible: false },
    {
      key: 'dealValue',
      label: 'Deal Value',
      defaultVisible: false,
      render: (row) => <span className="font-mono">{formatCurrencyINR(row.dealValue)}</span>
    },
    {
      key: 'poValue',
      label: 'PO Value',
      defaultVisible: true,
      render: (row) => (
        <span className="font-mono font-semibold text-gray-900">{formatCurrencyINR(row.poValue)}</span>
      )
    },
    {
      key: 'probability',
      label: 'Probability',
      defaultVisible: false,
      render: (row) => `${row.probability ?? 0}%`
    },
    {
      key: 'expectedClosureDate',
      label: 'Expected Closure Date',
      defaultVisible: false,
      render: (row) => formatCRMDate(row.expectedClosureDate)
    },
    { key: 'pmcName', label: 'PMC Name', defaultVisible: false },
    { key: 'jobNo', label: 'Job No.', defaultVisible: false },
    { key: 'quotationStatus', label: 'Quotation Given Status', defaultVisible: false },
    { key: 'orderStatus', label: 'Order Received Status', defaultVisible: false },
    { key: 'description', label: 'Project Description', defaultVisible: false },
    {
      key: 'contactMobile',
      label: 'Mobile',
      defaultVisible: true,
      render: (row) => <span className="font-mono text-gray-700">{row.contactMobile || '-'}</span>
    },
    { key: 'contactEmail', label: 'Email', defaultVisible: false },
    { key: 'state', label: 'State', defaultVisible: false },
    { key: 'city', label: 'City', defaultVisible: false },
    { key: 'address', label: 'Address', defaultVisible: false },
    { key: 'customerRefNo', label: 'Customer Ref. No.', defaultVisible: false },
    {
      key: 'customerRefDate',
      label: 'Customer Ref. Date',
      defaultVisible: false,
      render: (row) => formatCRMDate(row.customerRefDate)
    },
    { key: 'gstin', label: 'GSTIN', defaultVisible: false },
    {
      key: 'status',
      label: 'Status',
      defaultVisible: true,
      render: (row) => {
        const info = getStageInfo(row.status);
        return (
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${info.badge}`}>
            {info.label}
          </span>
        );
      }
    },
    {
      key: 'createdAt',
      label: 'Created',
      defaultVisible: true,
      render: (row) => <span className="text-gray-500 text-xs">{formatCRMDate(row.createdAt)}</span>
    },
    {
      key: 'remark',
      label: 'Remark',
      defaultVisible: true,
      render: (row) => (
        <span className="max-w-[160px] truncate block text-gray-500 text-xs" title={row.remark || ''}>
          {row.remark || '-'}
        </span>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      defaultVisible: true,
      required: true,
      sortable: false,
      filterable: false,
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddRemark?.(row);
          }}
          className="px-2.5 py-1 rounded-lg bg-[#31747d]/10 text-[#31747d] hover:bg-[#31747d]/20 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
        >
          <MessageSquare size={12} />
          <span>Remark</span>
        </button>
      )
    }
  ];
}
