import React from 'react';
import { ACCOUNT_STATUS_OPTIONS } from '../../../accounts/constants/accountStatusOptions';
import {
  safeText,
  formatDateOnly,
  calculateAgeing
} from '../../shared/utils/crmDisplayHelpers';

export const AccountMetadata = ({ account, onInlineStatusChange, updatingStatus = false }) => {
  if (!account) return null;
  const currentStatus = account.status || 'new';

  const items = [
    ['Account Date', formatDateOnly(account.accountDate || account.createdAt)],
    ['Category', safeText(account.verticalName || account.accountCategory)],
    ['Status', null],
    ['State', safeText(account.state)],
    ['GSTIN', safeText(account.gstin)],
    ['Ageing', calculateAgeing(account.createdAt)],
    ['Added By', safeText(account.createdByName)]
  ];

  return (
    <div className="account-metadata-grid">
      {items.map(([label, val]) => (
        <div
          key={label}
          className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 shadow-2xs min-w-0"
        >
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block truncate">
            {label}
          </span>
          {label === 'Status' && onInlineStatusChange ? (
            <select
              value={currentStatus}
              disabled={updatingStatus}
              onChange={(e) => onInlineStatusChange(e.target.value)}
              aria-label="Account Status"
              className="mt-0.5 w-full h-7 px-2 border border-gray-200 rounded-md bg-white text-xs font-semibold text-[#31747d] focus:border-[#31747d] focus:outline-none disabled:opacity-50 cursor-pointer"
            >
              {ACCOUNT_STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs font-semibold text-gray-800 block truncate mt-0.5">
              {val}
            </span>
          )}
        </div>
      ))}
    </div>
  );
};

export default AccountMetadata;
