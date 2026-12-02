import React from 'react';
import Table from '../../../../components/common/Table';
import { formatCRMDate, formatCurrencyINR, getStageInfo } from '../../shared/constants/crmOptions';

export const DealTable = ({
  items = [],
  loading = false,
  role = 'admin',
  onViewDeal
}) => {
  const columns = [
    {
      key: 'dealNumber',
      label: 'Deal ID',
      render: (row) => (
        <span className="font-mono font-bold text-[#31747d] whitespace-nowrap">
          {row.dealNumber || '-'}
        </span>
      )
    },
    {
      key: 'dealName',
      label: 'Deal / Project',
      render: (row) => (
        <div>
          <div className="font-semibold text-gray-900">{row.dealName || '-'}</div>
          <div className="text-[10.5px] text-gray-400">
            {row.productCategory || row.dealType || '-'}
          </div>
        </div>
      )
    },
    {
      key: 'customerName',
      label: 'Customer',
      render: (row) => (
        <div>
          <div className="text-gray-800 font-medium">{row.customerName || '-'}</div>
          {row.accountNumber && (
            <div className="text-[10.5px] font-mono text-gray-400">{row.accountNumber}</div>
          )}
        </div>
      )
    },
    {
      key: 'dealOwner',
      label: 'Owner',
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
      label: 'Stage',
      render: (row) => {
        const stageInfo = getStageInfo(row.status || row.stage || 'new');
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
      key: 'expectedClosureDate',
      label: 'Expected Close',
      render: (row) => (
        <span className="text-gray-500 whitespace-nowrap font-mono text-[11px]">
          {formatCRMDate(row.expectedClosureDate)}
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
      onRowDoubleClick={(row) => onViewDeal?.(row._id)}
      emptyMessage={loading ? 'Loading deal records...' : 'No deals found matching your criteria.'}
    />
  );
};

export default DealTable;
