import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const DataTable = ({
  columns = [],
  items = [],
  loading = false,
  emptyMessage = 'No records found.',
  pagination = { page: 1, totalPages: 1, total: 0, limit: 25 },
  onPageChange,
  onLimitChange,
  onRowClick,
  rowKey = 'id'
}) => {
  const page = Number(pagination?.page || 1);
  const totalPages = Math.max(1, Number(pagination?.totalPages || 1));
  const total = Number(pagination?.total ?? items.length);
  const limit = Math.min(100, Math.max(1, Number(pagination?.limit || 25)));

  if (loading) {
    return (
      <div className="py-12 text-center text-xs text-gray-500">
        Loading records...
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="py-12 text-center text-xs text-gray-500 border border-dashed border-gray-200 rounded-xl">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200/80">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#31747d] text-white text-[11px] font-bold uppercase tracking-wider">
              {columns.map((col) => (
                <th key={col.key} className="px-3.5 py-2.5 whitespace-nowrap">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs text-gray-700 bg-white">
            {items.map((row, idx) => {
              const keyVal = row[rowKey] || row._id || idx;
              return (
                <tr
                  key={keyVal}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={
                    onRowClick
                      ? 'hover:bg-[#31747d]/5 cursor-pointer transition-colors'
                      : 'hover:bg-gray-50/70 transition-colors'
                  }
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-3.5 py-2.5 align-middle">
                      {col.render ? col.render(row) : row[col.key] ?? '-'}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Responsive Mobile Cards (<768px) */}
      <div className="md:hidden space-y-2.5">
        {items.map((row, idx) => {
          const keyVal = row[rowKey] || row._id || idx;
          return (
            <div
              key={keyVal}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className="p-3.5 bg-white border border-gray-200 rounded-xl space-y-2 shadow-2xs"
            >
              {columns.map((col) => (
                <div key={col.key} className="flex items-start justify-between gap-3 text-xs">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide shrink-0">
                    {col.label}
                  </span>
                  <div className="text-right text-gray-800 break-words">
                    {col.render ? col.render(row) : row[col.key] ?? '-'}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Server-side Pagination Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <span>
            Showing page <strong className="text-gray-800">{page}</strong> of{' '}
            <strong className="text-gray-800">{totalPages}</strong> ({total} total)
          </span>
          {onLimitChange && (
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-7 px-2 border border-gray-200 rounded-md bg-white text-gray-700 text-xs focus:border-[#31747d] focus:outline-none"
            >
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
            </select>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange?.(page - 1)}
            className="h-7 px-2.5 rounded-md border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft size={13} />
            <span>Prev</span>
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(page + 1)}
            className="h-7 px-2.5 rounded-md border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight size={13} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataTable;
