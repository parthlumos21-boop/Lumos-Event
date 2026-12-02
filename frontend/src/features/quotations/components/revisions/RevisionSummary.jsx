import React from 'react';
import QuotationStatusBadge from '../QuotationStatusBadge';

export const RevisionSummary = ({ history }) => {
  if (!history) return null;
  const label = history.quotationContext === 'deal' ? 'Deal' : 'Account';

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-gray-100">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Revision History – {label}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {history.companyName || '-'}
            {history.projectName ? ` • ${history.projectName}` : ''}
          </p>
        </div>
        <QuotationStatusBadge status={history.currentStatus} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
            Quotation Number
          </span>
          <span className="font-mono font-bold text-[#31747d] mt-0.5 block">
            {history.quotationNumber}
          </span>
        </div>
        <div className="bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
            Current Revision
          </span>
          <span className="font-mono font-bold text-gray-900 mt-0.5 block">
            {history.currentRevisionCode}
          </span>
        </div>
        <div className="bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
            Total Revisions
          </span>
          <span className="font-bold text-gray-900 mt-0.5 block">
            {history.revisions?.length || 0}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RevisionSummary;
