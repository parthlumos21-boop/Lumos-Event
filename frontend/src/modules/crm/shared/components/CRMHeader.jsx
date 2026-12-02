import React from 'react';
import { ArrowLeft } from 'lucide-react';

export const CRMHeader = ({ title, subtitle, backLabel, onBack, actions }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-gray-200">
      <div className="flex items-start gap-3 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            title={backLabel || 'Back'}
            className="mt-0.5 p-2 rounded-xl border border-gray-200 bg-white text-gray-600 hover:text-[#31747d] hover:border-[#31747d]/40 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft size={15} />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight truncate">
            {title}
          </h1>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>

      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
};

export default CRMHeader;
