import React from 'react';
import Table from '../../../../components/common/Table';
import DealNumberMenu from '../../../deals/components/DealNumberMenu';
import { getDealStatusLabel } from '../../../deals/constants/dealStatusOptions';
import { formatCRMDate, formatCurrencyINR, getStageInfo } from '../../shared/constants/crmOptions';

export const DealTable = ({
  items = [],
  loading = false,
  role = 'admin',
  showDealType = false,
  canReassign = false,
  canDelete = false,
  onViewDeal,
  onAddReminder,
  onChangeStatus,
  onGenerateQuotation,
  onReassignDeal,
  onDeleteDeal
}) => {
  const columns = [
    {
      key: 'dealNumber',
      label: 'Deal No',
      render: (row) => (
        <DealNumberMenu
          deal={row}
          canReassign={canReassign}
          canDelete={canDelete}
          onViewDeal={(_, id) => onViewDeal?.(id)}
          onViewConvertedDeal={(_, id) => onViewDeal?.(id)}
          onManageDeal={(_, id) => onViewDeal?.(id)}
          onAddReminder={onAddReminder}
          onChangeStatus={onChangeStatus}
          onGenerateQuotation={(_, id) => onGenerateQuotation?.(id)}
          onReassignDeal={onReassignDeal}
          onDeleteDeal={onDeleteDeal}
        />
      )
    },
    {
      key: 'accountName',
      label: 'Account Name',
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
    {
      key: 'projectName',
      label: 'Project Name',
      render: (row) => (
        <div className="font-medium text-gray-900">{row.projectName || row.dealName || '-'}</div>
      )
    },
    {
      key: 'dealDate',
      label: 'Deal Date',
      render: (row) => (
        <span className="text-gray-600 whitespace-nowrap font-mono text-[11px]">
          {formatCRMDate(row.dealDate || row.createdAt)}
        </span>
      )
    },
    {
      key: 'dealOwner',
      label: 'Deal Owner',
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
    ...(showDealType
      ? [
          {
            key: 'dealType',
            label: 'Deal Type',
            render: (row) => row.dealType || '-'
          }
        ]
      : []),
    {
      key: 'status',
      label: 'Deal Status',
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
      render: (row) => (
        <span className="font-semibold text-gray-800 whitespace-nowrap">
          {formatCurrencyINR(row.dealValue)}
        </span>
      )
    },
    {
      key: 'poValue',
      label: 'PO Value',
      render: (row) => (
        <span className="font-semibold text-gray-800 whitespace-nowrap">
          {formatCurrencyINR(row.poValue)}
        </span>
      )
    },
    {
      key: 'jobNo',
      label: 'Job No',
      render: (row) => <span className="font-mono text-gray-700 whitespace-nowrap">{row.jobNo || '-'}</span>
    },
    {
      key: 'quotationNumber',
      label: 'Quotation No.',
      render: (row) => (
        <span className="font-mono text-[#31747d] font-semibold whitespace-nowrap">
          {row.quotationNumber || '-'}
        </span>
      )
    },
    {
      key: 'quotationOwnerName',
      label: 'Quotation Owner Name',
      render: (row) => row.quotationOwnerName || '-'
    },
    {
      key: 'reasonForLost',
      label: 'Lost Order Reason',
      render: (row) => row.reasonForLost || '-'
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
