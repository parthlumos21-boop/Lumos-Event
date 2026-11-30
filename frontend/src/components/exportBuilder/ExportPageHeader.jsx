import React from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';

export const ExportPageHeader = ({
  title,
  subtitle,
  backLabel = 'Back',
  onBack,
  onReset
}) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3.5 border-b border-gray-200">
      <div>
        <h1 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-gray-500 mt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft size={13} />
            <span>{backLabel}</span>
          </button>
        )}

        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="w-full sm:w-auto px-3 py-1.5 rounded-xl border border-[#31747d]/30 bg-[#31747d]/5 text-xs font-semibold text-[#31747d] hover:bg-[#31747d]/10 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default ExportPageHeader;
