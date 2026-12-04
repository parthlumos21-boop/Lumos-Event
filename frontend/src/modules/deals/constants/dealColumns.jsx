import React from 'react';
import OwnerAvatar from '../../../shared/components/OwnerAvatar';
import DealNumberMenu from '../components/DealNumberMenu';
import { formatCRMDate, formatCurrencyINR, getStageInfo } from '../../crm/shared/constants/crmOptions';

export const SEARCH_DEAL_NON_ADMIN_KEYS = [
  'dealNumber',
  'companyCustomerName',
  'projectName',
  'dealDate',
  'dealOwner',
  'quotationNumber',
  'quotationOwnerName'
];

export const getDealColumns = ({
  isAdmin = false,
  isSearch = false,
  canReassign = false,
  canDelete = false,
  actions = {}
} = {}) => {
  const allColumns = {
    dealNumber: {
      key: 'dealNumber',
      label: 'Deal No',
      render: (row) => (
        <DealNumberMenu
          deal={row}
          canReassign={canReassign}
          canDelete={canDelete}
          onViewDeal={actions.onViewDeal}
          onViewConvertedDeal={actions.onViewConvertedDeal}
          onManageDeal={actions.onManageDeal}
          onAddReminder={actions.onAddReminder}
          onChangeStatus={actions.onChangeStatus}
          onGenerateQuotation={actions.onGenerateQuotation}
          onReassignDeal={actions.onReassignDeal}
          onDeleteDeal={actions.onDeleteDeal}
        />
      )
    },
    companyCustomerName: {
      key: 'companyCustomerName',
      label: 'Customer Name',
      render: (row) => (
        <div className="font-semibold text-gray-900">
          {row.companyCustomerName || row.customerName || row.linkedAccountName || row.dealName || '-'}
        </div>
      )
    },
    projectName: {
      key: 'projectName',
      label: 'Project Name',
      render: (row) => row.projectName || row.dealName || '-'
    },
    dealDate: {
      key: 'dealDate',
      label: 'Deal Date',
      render: (row) => (
        <span className="whitespace-nowrap">{formatCRMDate(row.dealDate || row.createdAt)}</span>
      )
    },
    dealOwner: {
      key: 'dealOwner',
      label: 'Deal Owner',
      render: (row) => <OwnerAvatar name={row.dealOwner} ownerCode={row.ownerCode} />
    },
    poValue: {
      key: 'poValue',
      label: 'PO / Deal Value',
      render: (row) => (
        <span className="font-semibold text-gray-800 whitespace-nowrap">
          {formatCurrencyINR(row.poValue || row.dealValue)}
        </span>
      )
    },
    status: {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const info = getStageInfo(row.status || row.stage || 'new');
        return (
          <span className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold whitespace-nowrap ${info.badge}`}>
            {info.label}
          </span>
        );
      }
    },
    quotationNumber: {
      key: 'quotationNumber',
      label: 'Quotation No',
      render: (row) => (
        <span className="font-mono text-gray-700 whitespace-nowrap">{row.quotationNumber || '-'}</span>
      )
    },
    quotationOwnerName: {
      key: 'quotationOwnerName',
      label: 'Quotation Owner',
      render: (row) => row.quotationOwnerName || '-'
    }
  };

  if (isSearch && !isAdmin) {
    return SEARCH_DEAL_NON_ADMIN_KEYS.map((k) => allColumns[k]).filter(Boolean);
  }

  const fullKeys = [
    'dealNumber',
    'companyCustomerName',
    'projectName',
    'dealDate',
    'dealOwner',
    'poValue',
    'status',
    'quotationNumber',
    'quotationOwnerName'
  ];
  return fullKeys.map((k) => allColumns[k]).filter(Boolean);
};
