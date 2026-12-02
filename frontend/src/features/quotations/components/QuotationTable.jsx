import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import Table from '../../../components/common/Table';
import { formatCRMDate } from '../../../modules/crm/shared/constants/crmOptions';
import { formatQuotationCurrency } from '../utils/quotationFormatting';
import QuotationStatusBadge from './QuotationStatusBadge';

export const QuotationTable = ({
  items = [],
  loading = false,
  error = '',
  role = 'admin',
  busyId = '',
  onApprove,
  onReject,
  onOpenRevisions
}) => {
  if (error) {
    return (
      <div className="bg-white border border-rose-200 rounded-2xl p-6 text-center text-xs text-rose-600">
        {error}
      </div>
    );
  }

  const columns = [
    {
      key: 'oldQuotationNo',
      label: 'Old Quotation No.',
      render: (row) => (
        <span className="font-mono text-gray-500 whitespace-nowrap">
          {row.oldQuotationNo || '-'}
        </span>
      )
    },
    {
      key: 'quotationNumber',
      label: 'Quotation Number',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenRevisions?.(row);
          }}
          className="px-2.5 py-1 rounded-lg bg-[#31747d] hover:bg-[#275e65] text-white font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
          title="View Revision History"
        >
          {row.quotationNumber}
        </button>
      )
    },
    {
      key: 'quotationOwner',
      label: 'Quotation Owner',
      render: (row) => {
        const initial = (row.quotationOwner || '?').trim().charAt(0).toUpperCase();
        return (
          <div className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="w-6 h-6 rounded-full bg-[#31747d]/10 text-[#31747d] text-[10px] font-bold flex items-center justify-center shrink-0 font-mono">
              {initial}
            </span>
            <span className="font-medium text-gray-800">{row.quotationOwner || '-'}</span>
          </div>
        );
      }
    },
    {
      key: 'quotationDate',
      label: 'Quotation Date',
      render: (row) => (
        <span className="font-mono text-gray-500 whitespace-nowrap text-[11px]">
          {formatCRMDate(row.quotationDate)}
        </span>
      )
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (row) => (
        <span className="font-semibold text-gray-900 whitespace-nowrap">
          {formatQuotationCurrency(row.amount, row.currency)}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <QuotationStatusBadge status={row.status} />
    },
    {
      key: 'companyName',
      label: 'Company Name',
      render: (row) => (
        <span className="font-semibold text-gray-900">{row.companyName || '-'}</span>
      )
    },
    {
      key: 'projectName',
      label: 'Project Name',
      render: (row) => row.projectName || '-'
    },
    {
      key: 'contactPerson',
      label: 'Contact Person',
      render: (row) => (
        <span className="whitespace-nowrap">{row.contactPerson || '-'}</span>
      )
    },
    {
      key: 'validUntil',
      label: 'Valid Until',
      render: (row) => (
        <span className="font-mono text-gray-500 whitespace-nowrap text-[11px]">
          {formatCRMDate(row.validUntil)}
        </span>
      )
    },
    {
      key: 'decision',
      label: 'Decision',
      filterable: false,
      sortable: false,
      render: (row) => {
        const isOpen = row.status === 'Open' || row.status === 'Draft' || row.status === 'Sent';
        if (!isOpen) return <span className="text-gray-400">-</span>;
        const busy = busyId === row.id;
        return (
          <div className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              disabled={busy}
              onClick={() => onApprove?.(row)}
              title="Approve Quotation"
              className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 size={13} />
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onReject?.(row)}
              title="Reject Quotation"
              className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer disabled:opacity-50"
            >
              <XCircle size={13} />
            </button>
          </div>
        );
      }
    }
  ];

  return (
    <div className="quotations-table-shell">
      <Table
        columns={columns}
        data={items}
        keyField="id"
        pageSize={10}
        role={role}
        onRowDoubleClick={(row) => onOpenRevisions?.(row)}
        emptyMessage={loading ? 'Loading quotations...' : 'No quotations found for this tab.'}
      />
    </div>
  );
};

export default QuotationTable;
