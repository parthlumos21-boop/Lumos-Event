import React from 'react';
import { DEAL_STATUS_OPTIONS, getDealStatusLabel } from '../../../deals/constants/dealStatusOptions';
import {
  safeText,
  formatDateOnly,
  formatCurrencyDisplay
} from '../details/utils/dealDetailsHelpers';

export const DealSummary = ({ deal, onInlineStatusChange, updatingStatus = false }) => {
  if (!deal) return null;

  const statusKey = deal.status || 'new';

  const topRow = [
    ['DEAL NAME', safeText(deal.dealName || deal.projectName || deal.title)],
    ['CUSTOMER', safeText(deal.customerName || deal.linkedAccountName)],
    ['DEAL DATE', formatDateOnly(deal.dealDate || deal.createdAt)],
    ['DEAL TYPE', safeText(deal.dealType)],
    ['DEAL OWNER', safeText(deal.dealOwner)]
  ];

  const bottomRow = [
    ['DEAL VALUE', formatCurrencyDisplay(deal.dealValue ?? deal.amount ?? deal.value ?? 0)],
    ['DEAL SCORE', String(deal.dealScore ?? 0)],
    ['PROBABILITY', `${deal.probability ?? 0}%`],
    ['EXPECTED CLOSURE DATE', formatDateOnly(deal.expectedClosureDate || deal.expectedCloseDate)],
    ['DEAL STATUS', getDealStatusLabel(statusKey), true]
  ];

  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="deal-summary-row-grid">
        {topRow.map(([label, val]) => (
          <div key={label} className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
              {label}
            </span>
            <span className="text-xs font-semibold text-gray-900 block break-words mt-1">
              {val}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-gray-100 pt-4 deal-summary-row-grid">
        {bottomRow.map(([label, val, isStatus]) => (
          <div key={label} className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
              {label}
            </span>
            {isStatus && onInlineStatusChange ? (
              <select
                value={statusKey}
                disabled={updatingStatus}
                onChange={(e) => onInlineStatusChange(e.target.value)}
                aria-label="Deal Status"
                className="mt-1 w-full max-w-[180px] h-7 px-2 border border-gray-200 rounded-md bg-white text-xs font-bold text-[#31747d] focus:border-[#31747d] focus:outline-none disabled:opacity-50 cursor-pointer"
              >
                {DEAL_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : isStatus ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#31747d] mt-1">
                <span className="w-2 h-2 rounded-full bg-[#31747d] inline-block" />
                <span>{val}</span>
              </span>
            ) : (
              <span className="text-xs font-bold text-gray-900 block break-words mt-1">
                {val}
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default DealSummary;
