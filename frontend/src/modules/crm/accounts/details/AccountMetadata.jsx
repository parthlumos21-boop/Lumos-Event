import React from 'react';
import { ACCOUNT_STATUS_OPTIONS } from '../../../accounts/constants/accountStatusOptions';
import { VERTICAL_OPTIONS, STATE_OPTIONS } from '../../shared/constants/crmOptions';
import InlineMetadataField from '../../shared/components/InlineMetadataField';
import {
  safeText,
  formatDateOnly,
  calculateAgeing
} from '../../shared/utils/crmDisplayHelpers';

export const AccountMetadata = ({
  account,
  onInlineStatusChange,
  onInlineFieldSave,
  updatingStatus = false
}) => {
  if (!account) return null;
  const currentStatus = account.status || 'new';
  const currentStatusLabel =
    ACCOUNT_STATUS_OPTIONS.find((opt) => opt.value === currentStatus)?.label || currentStatus;

  return (
    <div className="account-summary-strip">
      <div className="account-summary-cell">
        <InlineMetadataField
          label="Account Date"
          displayValue={formatDateOnly(account.accountDate || account.createdAt)}
          rawValue={account.accountDate || account.createdAt}
          fieldKey="accountDate"
          inputType="date"
          onSave={onInlineFieldSave}
        />
      </div>

      <div className="account-summary-cell">
        <InlineMetadataField
          label="Category"
          displayValue={safeText(account.verticalName || account.accountCategory)}
          rawValue={account.verticalName || account.accountCategory || ''}
          fieldKey="verticalName"
          inputType="select"
          options={VERTICAL_OPTIONS}
          onSave={onInlineFieldSave}
        />
      </div>

      <div className="account-summary-cell">
        <InlineMetadataField
          label="Status"
          displayValue={currentStatusLabel}
          rawValue={currentStatus}
          fieldKey="status"
          inputType="select"
          options={ACCOUNT_STATUS_OPTIONS}
          disabled={updatingStatus}
          onSave={onInlineStatusChange ? (_, val) => onInlineStatusChange(val) : undefined}
        />
      </div>

      <div className="account-summary-cell">
        <InlineMetadataField
          label="State"
          displayValue={safeText(account.state)}
          rawValue={account.state || ''}
          fieldKey="state"
          inputType="select"
          options={STATE_OPTIONS}
          onSave={onInlineFieldSave}
        />
      </div>

      <div className="account-summary-cell">
        <InlineMetadataField
          label="GSTIN"
          displayValue={safeText(account.gstin)}
          rawValue={account.gstin || ''}
          fieldKey="gstin"
          inputType="text"
          onSave={onInlineFieldSave}
        />
      </div>

      <div className="account-summary-cell">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8491A5] block truncate">
          Ageing
        </span>
        <span className="text-[13px] font-semibold text-[#172033] block truncate mt-0.5">
          {calculateAgeing(account.createdAt)}
        </span>
      </div>

      <div className="account-summary-cell">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#8491A5] block truncate">
          Added By
        </span>
        <span className="text-[13px] font-semibold text-[#172033] block truncate mt-0.5">
          {safeText(account.createdByName)}
        </span>
      </div>
    </div>
  );
};

export default AccountMetadata;
