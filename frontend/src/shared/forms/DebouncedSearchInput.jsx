import React from 'react';
import { Search, X } from 'lucide-react';

export const DebouncedSearchInput = ({
  value = '',
  onChange,
  placeholder = 'Search...',
  className = ''
}) => (
  <div className={`relative w-full max-w-[420px] ${className}`}>
    <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      className="w-full h-9 pl-9 pr-8 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm text-[#1F2937] placeholder:text-[#6B7280] focus:border-[#31747d] focus:outline-none"
    />
    {value && (
      <button
        type="button"
        onClick={() => onChange?.('')}
        aria-label="Clear search"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
      >
        <X size={14} />
      </button>
    )}
  </div>
);

export default DebouncedSearchInput;
