import React from 'react';
import { MessageSquare } from 'lucide-react';
import Table from '../../../../components/common/Table';
import { formatCRMDate, formatCurrencyINR, getStageInfo } from '../../shared/constants/crmOptions';

export const AccountTable = ({
  items = [],
  loading = false,
  role = 'admin',
  onViewAccount,
  onAddRemark
}) => {
  const columns = [
    {
      key: 'accountNumber',
      label: 'Account Number',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewAccount?.(row._id || row.id);
          }}
          className="inline-flex items-center justify-center min-w-[64px] px-3 py-1 rounded-md bg-[#31747d] hover:bg-[#275e65] text-white font-mono font-bold text-[11px] shadow-2xs transition-colors cursor-pointer whitespace-nowrap"
          title="View Account Details"
        >
          {row.accountNumber || row.accountNo || '-'}
        </button>
      )
    },
    {
      key: 'accountName',
      label: 'Account Name',
      render: (row) => (
        <div>
          <div className="font-semibold text-gray-900">{row.accountName || '-'}</div>
          <div className="text-[10.5px] text-gray-400">
            {row.customerType || row.verticalName || '-'}
          </div>
        </div>
      )
    },
    {
      key: 'accountOwner',
      label: 'Owner',
      render: (row) => {
        const initial = (row.accountOwner || '?').trim().charAt(0).toUpperCase();
        return (
          <div className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="w-6 h-6 rounded-full bg-[#31747d]/10 text-[#31747d] text-[10px] font-bold flex items-center justify-center shrink-0 font-mono">
              {initial}
            </span>
            <span className="font-medium text-gray-800">{row.accountOwner || '-'}</span>
          </div>
        );
      }
    },
    {
      key: 'projectName',
      label: 'Project',
      render: (row) => row.projectName || '-'
    },
    {
      key: 'contactMobile',
      label: 'Mobile',
      render: (row) => (
        <span className="font-mono whitespace-nowrap">{row.contactMobile || '-'}</span>
      )
    },
    {
      key: 'poValue',
      label: 'PO Value',
      render: (row) => (
        <span className="font-semibold text-gray-800 whitespace-nowrap">
          {formatCurrencyINR(row.poValue ?? row.dealValue)}
        </span>
      )
    },
    {
      key: 'stage',
      label: 'Status',
      render: (row) => {
        const stageInfo = getStageInfo(row.stage);
        return (
          <span
            className={`px-2.5 py-0.5 rounded-full border text-[10.5px] font-semibold whitespace-nowrap ${stageInfo.badge}`}
          >
            {stageInfo.label}
          </span>
        );
      }
    },
    {
      key: 'createdAt',
      label: 'Created',
      render: (row) => (
        <span className="text-gray-500 whitespace-nowrap font-mono text-[11px]">
          {formatCRMDate(row.createdAt)}
        </span>
      )
    },
    {
      key: 'remarkAction',
      label: 'Remark',
      filterable: false,
      sortable: false,
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddRemark?.(row);
          }}
          className="px-2.5 py-1 rounded-lg bg-[#31747d]/10 text-[#31747d] hover:bg-[#31747d] hover:text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
          title="Add Notes / Remarks"
        >
          <MessageSquare size={12} />
          <span>Remark</span>
        </button>
      )
    }
  ];

  return (
    <Table
      columns={columns}
      data={items}
      keyField="_id"
      pageSize={10}
      role={role}
      onRowDoubleClick={(row) => onViewAccount?.(row._id)}
      emptyMessage={loading ? 'Loading account records...' : 'No accounts found matching your criteria.'}
    />
  );
};

export default AccountTable;
