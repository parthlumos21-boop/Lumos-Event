import React from 'react';
import Table from '../../../../components/common/Table';
import { formatCRMDate, formatCurrencyINR, getStageInfo } from '../../shared/constants/crmOptions';

export const AccountTable = ({
  items = [],
  loading = false,
  role = 'admin',
  onViewAccount
}) => {
  const columns = [
    {
      key: 'accountNumber',
      label: 'Account ID',
      render: (row) => (
        <span className="font-mono font-bold text-[#31747d] whitespace-nowrap">
          {row.accountNumber || '-'}
        </span>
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
