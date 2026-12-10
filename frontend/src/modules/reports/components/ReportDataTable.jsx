import React from 'react';
import ReportPagination from './ReportPagination';

function formatCell(val, dataType) {
  if (val === null || val === undefined || val === '') return '-';
  if (dataType === 'date') {
    const d = new Date(val);
    return Number.isNaN(d.getTime())
      ? String(val)
      : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  if (dataType === 'currency') {
    const num = Number(val);
    return Number.isNaN(num)
      ? String(val)
      : `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (dataType === 'percent') {
    return `${val}%`;
  }
  return String(val);
}

export const ReportDataTable = ({
  columns = [],
  rows = [],
  totalRecords = 0,
  page = 1,
  pageSize = 25,
  loading = false,
  onPageChange,
  onPageSizeChange
}) => {
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400">
        Loading report data...
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400">
        No matching records found for the selected filters.
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#31747d] text-white text-[11px] uppercase tracking-wider">
              {columns.map((col) => (
                <th key={col.key} className="px-3 py-2.5 font-semibold whitespace-nowrap">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-[12px] text-gray-800">
            {rows.map((row, idx) => (
              <tr key={idx} className="hover:bg-[#F8FAFC]">
                {columns.map((col) => (
                  <td key={col.key} className="px-3 py-2 whitespace-nowrap max-w-[260px] truncate">
                    {formatCell(row[col.key], col.dataType)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ReportPagination
        page={page}
        pageSize={pageSize}
        totalRecords={totalRecords}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
};

export default ReportDataTable;
