import React from 'react';
import { X } from 'lucide-react';

export const ActiveFilterChips = ({ chips = [], onRemoveChip, onClearAll }) => {
  if (!chips.length) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 py-1">
      {chips.map((chip) => (
        <span
          key={chip.id}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#31747d]/10 border border-[#31747d]/20 text-[11px] font-semibold text-[#31747d]"
        >
          <span className="truncate max-w-[220px]">{chip.label}</span>
          <button
            type="button"
            onClick={() => onRemoveChip?.(chip)}
            aria-label={`Remove ${chip.label}`}
            className="hover:text-[#1f4f55] cursor-pointer shrink-0"
          >
            <X size={12} />
          </button>
        </span>
      ))}

      <button
        type="button"
        onClick={onClearAll}
        className="text-[11px] font-semibold text-gray-500 hover:text-gray-800 underline ml-1 cursor-pointer"
      >
        Clear All
      </button>
    </div>
  );
};

export default ActiveFilterChips;
