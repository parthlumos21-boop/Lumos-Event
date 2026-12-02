import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const QuotationPagination = ({ page = 1, totalPages = 1, total = 0, onPageChange }) => (
  <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50 flex items-center justify-between text-xs text-gray-600">
    <span>
      Total: <strong className="text-gray-900">{total}</strong> • Page {page} of {totalPages}
    </span>
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
        aria-label="Previous page"
      >
        <ChevronLeft size={14} />
      </button>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="p-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
        aria-label="Next page"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  </div>
);

export default QuotationPagination;
