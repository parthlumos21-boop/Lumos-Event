import React from 'react';
import DealNumberMenu from '../../../deals/components/DealNumberMenu';
import { getDealStatusLabel } from '../../../deals/constants/dealStatusOptions';
import { formatCRMDate, formatCurrencyINR, getStageInfo } from '../../shared/constants/crmOptions';

export const DEAL_COLUMN_GROUPS = [
  {
    id: 'deal',
    label: 'Deal Information',
    keys: ['dealNumber', 'dealName', 'dealDate', 'dealType', 'dealOwner', 'probability', 'expectedClosureDate', 'description']
  },
  {
    id: 'account_contact',
    label: 'Account & Contact Information',
    keys: ['accountName', 'accountNumber', 'customerName', 'contactPerson', 'contactMobile', 'secondaryPhone', 'contactEmail', 'address', 'city', 'state', 'consultantName']
  },
  {
    id: 'project',
    label: 'Project Information',
    keys: ['projectName', 'productCategory', 'jobNo', 'pmcName']
  },
  {
    id: 'pipeline',
    label: 'Pipeline & Status',
    keys: ['status', 'quotationNumber', 'quotationOwnerName', 'quotationStatus', 'orderStatus', 'reasonForLost']
  },
  {
    id: 'commercial',
    label: 'Commercial Information',
    keys: ['dealValue', 'poValue', 'gstin', 'customerRefNo', 'customerRefDate']
  },
  {
    id: 'tracking',
    label: 'Tracking Information',
    keys: ['createdByName', 'updatedAt', 'createdAt']
  }
];

export const DEAL_VIEW_TEMPLATES = [
  {
    id: 'default',
    label: 'Default Deal View',
    keys: ['dealNumber', 'accountName', 'projectName', 'dealDate', 'dealOwner', 'status', 'dealValue', 'poValue', 'jobNo', 'quotationNumber', 'quotationOwnerName', 'reasonForLost']
  },
  {
    id: 'sales',
    label: 'Sales Performance View',
    keys: ['dealNumber', 'accountName', 'dealOwner', 'dealType', 'dealValue', 'probability', 'expectedClosureDate', 'status']
  },
  {
    id: 'project',
    label: 'Project Tracking View',
    keys: ['dealNumber', 'accountName', 'projectName', 'productCategory', 'jobNo', 'consultantName', 'dealDate', 'status']
  },
  {
    id: 'quotation',
    label: 'Quotation Tracking View',
    keys: ['dealNumber', 'accountName', 'projectName', 'quotationNumber', 'quotationOwnerName', 'dealValue', 'status', 'reasonForLost']
  },
  {
    id: 'commercial',
    label: 'Commercial View',
    keys: ['dealNumber', 'accountName', 'projectName', 'dealValue', 'poValue', 'customerRefNo', 'customerRefDate', 'orderStatus']
  }
];

export function buildDealColumnRegistry({
  showDealType = false,
  canReassign = false,
  canDelete = false,
  onViewDeal,
  onAddReminder,
  onChangeStatus,
  onGenerateQuotation,
  onReassignDeal,
  onDeleteDeal
} = {}) {
  return [
    {
      key: 'dealNumber',
      label: 'Deal No',
      defaultVisible: true,
      required: true,
      render: (row) => (
        <DealNumberMenu
          deal={row}
          canReassign={canReassign}
          canDelete={canDelete}
          onViewDeal={(_, id) => onViewDeal?.(id)}
          onAddReminder={onAddReminder}
          onChangeStatus={onChangeStatus}
          onGenerateQuotation={(_, id) => onGenerateQuotation?.(id)}
          onReassignDeal={onReassignDeal}
          onDeleteDeal={onDeleteDeal}
        />
      )
    },
    { key: 'dealName', label: 'Deal Name', defaultVisible: false },
    {
      key: 'accountName',
      label: 'Account Name',
      defaultVisible: true,
      render: (row) => (
        <div>
          <div className="font-semibold text-gray-900">
            {row.accountName || row.linkedAccountName || row.customerName || '-'}
          </div>
          {row.accountNumber && (
            <div className="text-[10.5px] font-mono text-gray-400">{row.accountNumber}</div>
          )}
        </div>
      )
    },
    { key: 'accountNumber', label: 'Account Number', defaultVisible: false },
    {
      key: 'projectName',
      label: 'Project Name',
      defaultVisible: true,
      render: (row) => (
        <div className="font-medium text-gray-900">{row.projectName || row.dealName || '-'}</div>
      )
    },
    {
      key: 'dealDate',
      label: 'Deal Date',
      defaultVisible: true,
      render: (row) => (
        <span className="text-gray-600 whitespace-nowrap font-mono text-[11px]">
          {formatCRMDate(row.dealDate || row.createdAt)}
        </span>
      )
    },
    {
      key: 'dealOwner',
      label: 'Deal Owner',
      defaultVisible: true,
      render: (row) => {
        const initial = (row.dealOwner || '?').trim().charAt(0).toUpperCase();
        return (
          <div className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="w-6 h-6 rounded-full bg-[#31747d]/10 text-[#31747d] text-[10px] font-bold flex items-center justify-center shrink-0 font-mono">
              {initial}
            </span>
            <span className="font-medium text-gray-800">{row.dealOwner || '-'}</span>
          </div>
        );
      }
    },
    {
      key: 'dealType',
      label: 'Deal Type',
      defaultVisible: Boolean(showDealType),
      render: (row) => row.dealType || '-'
    },
    {
      key: 'status',
      label: 'Deal Status',
      defaultVisible: true,
      render: (row) => {
        const statusVal = row.status || 'new';
        const badgeInfo = getStageInfo(statusVal);
        return (
          <span
            className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold whitespace-nowrap ${badgeInfo.badge}`}
          >
            {getDealStatusLabel(statusVal)}
          </span>
        );
      }
    },
    {
      key: 'dealValue',
      label: 'Deal Value',
      defaultVisible: true,
      render: (row) => (
        <span className="font-semibold text-gray-800 whitespace-nowrap">
          {formatCurrencyINR(row.dealValue)}
        </span>
      )
    },
    {
      key: 'poValue',
      label: 'PO Value',
      defaultVisible: true,
      render: (row) => (
        <span className="font-semibold text-gray-800 whitespace-nowrap">
          {formatCurrencyINR(row.poValue)}
        </span>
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
    { key: 'description', label: 'Deal Description', defaultVisible: false },
    { key: 'customerName', label: 'Customer Name', defaultVisible: false },
    { key: 'contactPerson', label: 'Contact Name', defaultVisible: false },
    { key: 'contactMobile', label: 'Phone', defaultVisible: false },
    { key: 'secondaryPhone', label: 'Secondary Phone', defaultVisible: false },
    { key: 'contactEmail', label: 'Email', defaultVisible: false },
    { key: 'address', label: 'Address', defaultVisible: false },
    { key: 'city', label: 'City', defaultVisible: false },
    { key: 'state', label: 'State', defaultVisible: false },
    { key: 'consultantName', label: 'Consultant Name', defaultVisible: false },
    { key: 'productCategory', label: 'Product Category', defaultVisible: false },
    {
      key: 'jobNo',
      label: 'Job No',
      defaultVisible: true,
      render: (row) => <span className="font-mono text-gray-700 whitespace-nowrap">{row.jobNo || '-'}</span>
    },
    { key: 'pmcName', label: 'PMC Name', defaultVisible: false },
    {
      key: 'quotationNumber',
      label: 'Quotation No.',
      defaultVisible: true,
      render: (row) => (
        <span className="font-mono text-[#31747d] font-semibold whitespace-nowrap">
          {row.quotationNumber || '-'}
        </span>
      )
    },
    {
      key: 'quotationOwnerName',
      label: 'Quotation Owner Name',
      defaultVisible: true,
      render: (row) => row.quotationOwnerName || '-'
    },
    { key: 'quotationStatus', label: 'Quotation Given Status', defaultVisible: false },
    { key: 'orderStatus', label: 'Order Received Status', defaultVisible: false },
    { key: 'gstin', label: 'GSTIN', defaultVisible: false },
    { key: 'customerRefNo', label: 'Customer Ref. No.', defaultVisible: false },
    {
      key: 'customerRefDate',
      label: 'Customer Ref. Date',
      defaultVisible: false,
      render: (row) => formatCRMDate(row.customerRefDate)
    },
    {
      key: 'reasonForLost',
      label: 'Lost Order Reason',
      defaultVisible: true,
      render: (row) => row.reasonForLost || '-'
    },
    { key: 'createdByName', label: 'Added By', defaultVisible: false },
    {
      key: 'updatedAt',
      label: 'Last Updated',
      defaultVisible: false,
      render: (row) => formatCRMDate(row.updatedAt)
    },
    {
      key: 'createdAt',
      label: 'Created',
      defaultVisible: false,
      render: (row) => formatCRMDate(row.createdAt)
    }
  ];
}
