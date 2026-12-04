import React from 'react';
import { RefreshCw } from 'lucide-react';
import OwnerAvatar from '../../../shared/components/OwnerAvatar';
import { formatCRMDate, formatCurrencyINR, getStageInfo } from '../../crm/shared/constants/crmOptions';

export const SEARCH_ACCOUNT_NON_ADMIN_COLUMN_KEYS = [
  'accountNumber',
  'name',
  'accountDate',
  'accountOwner',
  'status',
  'projectName',
  'quotationNumber',
  'quotationOwnerName'
];

export const getAccountColumns = ({ isAdmin = false, isSearch = false, onViewAccount, onReassign } = {}) => {
  const allColumns = {
    accountNumber: {
      key: 'accountNumber',
      label: 'Account Number',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewAccount?.(row.id || row._id);
          }}
          className="inline-flex items-center justify-center min-w-[64px] px-3 py-1 rounded-md bg-[#31747d] hover:bg-[#275e65] text-white font-mono font-bold text-[11px] shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
        >
          {row.accountNumber || row.accountNo || '-'}
        </button>
      )
    },
    name: {
      key: 'name',
      label: 'Account Name',
      render: (row) => (
        <div>
          <div className="font-semibold text-gray-900">{row.name || row.accountName || '-'}</div>
          {isAdmin && (row.customerType || row.verticalName) && (
            <div className="text-[10.5px] text-gray-400">{row.customerType || row.verticalName}</div>
          )}
        </div>
      )
    },
    accountDate: {
      key: 'accountDate',
      label: 'Account Date',
      render: (row) => (
        <span className="whitespace-nowrap">{formatCRMDate(row.accountDate || row.createdAt)}</span>
      )
    },
    accountOwner: {
      key: 'accountOwner',
      label: 'Account Owner',
      render: (row) => <OwnerAvatar name={row.accountOwner} ownerCode={row.ownerCode} />
    },
    status: {
      key: 'status',
      label: 'Status',
      render: (row) => {
        const info = getStageInfo(row.status || 'new');
        return (
          <span className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold whitespace-nowrap ${info.badge}`}>
            {info.label}
          </span>
        );
      }
    },
    projectName: {
      key: 'projectName',
      label: 'Project Name',
      render: (row) => row.projectName || '-'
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
    },
    contactMobile: {
      key: 'contactMobile',
      label: 'Mobile',
      render: (row) => <span className="font-mono whitespace-nowrap">{row.contactMobile || '-'}</span>
    },
    poValue: {
      key: 'poValue',
      label: 'PO Value',
      render: (row) => (
        <span className="font-semibold text-gray-800 whitespace-nowrap">
          {formatCurrencyINR(row.poValue ?? row.dealValue)}
        </span>
      )
    },
    actions: {
      key: 'actions',
      label: 'Actions',
      render: (row) =>
        onReassign ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReassign(row);
            }}
            className="px-2 py-1 rounded-md border border-[#31747d]/30 text-[#31747d] hover:bg-[#31747d] hover:text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw size={11} />
            <span>Re-Assign</span>
          </button>
        ) : null
    }
  };

  if (isSearch && !isAdmin) {
    return SEARCH_ACCOUNT_NON_ADMIN_COLUMN_KEYS.map((k) => allColumns[k]).filter(Boolean);
  }

  const fullKeys = [
    'accountNumber',
    'name',
    'accountDate',
    'accountOwner',
    'projectName',
    'contactMobile',
    'poValue',
    'status',
    'quotationNumber',
    'quotationOwnerName',
    ...(onReassign ? ['actions'] : [])
  ];
  return fullKeys.map((k) => allColumns[k]).filter(Boolean);
};
