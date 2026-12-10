import React from 'react';

export const ReportPagination = ({
  page = 1,
  pageSize = 25,
  totalRecords = 0,
  onPageChange,
  onPageSizeChange
}) => {
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));
  const start = totalRecords === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalRecords, page * pageSize);

  const pages = [];
  const startPage = Math.max(1, page - 2);
  const endPage = Math.min(totalPages, startPage + 4);
  for (let p = startPage; p <= endPage; p += 1) pages.push(p);

  return (
    <div className="px-4 py-2.5 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2 text-[12px] text-gray-600 bg-gray-50/70">
      <div className="flex items-center gap-2.5">
        <span>
          Showing <strong className="text-gray-900">{start}–{end}</strong> of{' '}
          <strong className="text-gray-900">{totalRecords}</strong> records
        </span>
        {onPageSizeChange && (
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-7 px-2 border border-gray-200 rounded-md bg-white text-[11px]"
          >
            {[10, 25, 50, 100].map((s) => (
              <option key={s} value={s}>{s} / page</option>
            ))}
          </select>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange?.(1)}
          className="h-7 px-2.5 rounded border border-gray-200 bg-white text-[11px] font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
        >
          First
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange?.(p)}
            className={`h-7 min-w-[28px] px-2 rounded border text-[11px] font-semibold cursor-pointer ${
              p === page
                ? 'bg-[#31747d] border-[#31747d] text-white'
                : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange?.(totalPages)}
          className="h-7 px-2.5 rounded border border-gray-200 bg-white text-[11px] font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
        >
          Last
        </button>
      </div>
    </div>
  );
};

export default ReportPagination;
