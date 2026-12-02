import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const CrmPaginationFooter = ({
  pagination = { page: 1, totalPages: 1, total: 0 },
  onPageChange,
  borderless = false
}) => (
  <div
    className={`flex items-center justify-between text-xs text-gray-600 ${
      borderless ? '' : 'pt-4 mt-2 border-t border-[#E5E7EB]'
    }`}
  >
    <span>
      Total: <strong className="font-semibold text-[#1F2937]">{pagination.total}</strong> • Page{' '}
      {pagination.page} of {pagination.totalPages}
    </span>
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        disabled={pagination.page <= 1}
        onClick={() => onPageChange(pagination.page - 1)}
        className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
        aria-label="Previous page"
      >
        <ChevronLeft size={14} />
      </button>
      <button
        type="button"
        disabled={pagination.page >= pagination.totalPages}
        onClick={() => onPageChange(pagination.page + 1)}
        className="w-8 h-8 flex items-center justify-center rounded border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
        aria-label="Next page"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  </div>
);

export default CrmPaginationFooter;
