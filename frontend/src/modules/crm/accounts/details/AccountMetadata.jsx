import React from 'react';
import { STAGE_META } from '../../shared/constants/crmOptions';
import {
  safeText,
  formatDateOnly,
  calculateAgeing
} from '../../shared/utils/crmDisplayHelpers';

export const AccountMetadata = ({ account }) => {
  if (!account) return null;
  const stageKey = account.stage || account.status || 'new';
  const statusLabel = STAGE_META[stageKey]?.label || safeText(stageKey);

  const items = [
    ['Account Date', formatDateOnly(account.accountDate || account.createdAt)],
    ['Category', safeText(account.verticalName || account.accountCategory)],
    ['Status', statusLabel],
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
          <span className="text-xs font-semibold text-gray-800 block truncate mt-0.5">
            {val}
          </span>
        </div>
      ))}
    </div>
  );
};

export default AccountMetadata;
