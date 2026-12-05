import React from 'react';
import { DEAL_STATUS_OPTIONS, getDealStatusLabel } from '../../../deals/constants/dealStatusOptions';
import { DEAL_TYPE_OPTIONS } from '../../shared/constants/crmOptions';
import InlineMetadataField from '../../shared/components/InlineMetadataField';
import {
  safeText,
  formatDateOnly,
  formatCurrencyDisplay
} from '../details/utils/dealDetailsHelpers';

const DEAL_LABEL_CLASS = 'text-[10px] font-bold uppercase tracking-wider text-gray-400 block';
const DEAL_VALUE_CLASS = 'text-xs font-semibold text-gray-900';
const DEAL_BOLD_VALUE_CLASS = 'text-xs font-bold text-gray-900';

export const DealSummary = ({
  deal,
  onInlineStatusChange,
  onInlineFieldSave,
  updatingStatus = false
}) => {
  if (!deal) return null;

  const statusKey = deal.status || 'new';

  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="deal-summary-row-grid">
        <InlineMetadataField
          label="DEAL NAME"
          displayValue={safeText(deal.dealName || deal.projectName || deal.title)}
          rawValue={deal.dealName || deal.projectName || deal.title || ''}
          fieldKey="dealName"
          inputType="text"
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_VALUE_CLASS}
        />

        <InlineMetadataField
          label="CUSTOMER"
          displayValue={safeText(deal.customerName || deal.linkedAccountName)}
          rawValue={deal.customerName || deal.linkedAccountName || ''}
          fieldKey="customerName"
          inputType="text"
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_VALUE_CLASS}
        />

        <InlineMetadataField
          label="DEAL DATE"
          displayValue={formatDateOnly(deal.dealDate || deal.createdAt)}
          rawValue={deal.dealDate || deal.createdAt}
          fieldKey="dealDate"
          inputType="date"
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_VALUE_CLASS}
        />

        <InlineMetadataField
          label="DEAL TYPE"
          displayValue={safeText(deal.dealType)}
          rawValue={deal.dealType || ''}
          fieldKey="dealType"
          inputType="select"
          options={DEAL_TYPE_OPTIONS}
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_VALUE_CLASS}
        />

        <InlineMetadataField
          label="DEAL OWNER"
          displayValue={safeText(deal.dealOwner)}
          rawValue={deal.dealOwner || ''}
          fieldKey="dealOwner"
          inputType="text"
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_VALUE_CLASS}
        />
      </div>

      <div className="border-t border-gray-100 pt-4 deal-summary-row-grid">
        <InlineMetadataField
          label="DEAL VALUE"
          displayValue={formatCurrencyDisplay(deal.dealValue ?? deal.amount ?? deal.value ?? 0)}
          rawValue={deal.dealValue ?? deal.amount ?? deal.value ?? 0}
          fieldKey="dealValue"
          inputType="number"
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_BOLD_VALUE_CLASS}
        />

        <InlineMetadataField
          label="DEAL SCORE"
          displayValue={String(deal.dealScore ?? 0)}
          rawValue={deal.dealScore ?? 0}
          fieldKey="dealScore"
          inputType="number"
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_BOLD_VALUE_CLASS}
        />

        <InlineMetadataField
          label="PROBABILITY"
          displayValue={`${deal.probability ?? 0}%`}
          rawValue={deal.probability ?? 0}
          fieldKey="probability"
          inputType="number"
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_BOLD_VALUE_CLASS}
        />

        <InlineMetadataField
          label="EXPECTED CLOSURE DATE"
          displayValue={formatDateOnly(deal.expectedClosureDate || deal.expectedCloseDate)}
          rawValue={deal.expectedClosureDate || deal.expectedCloseDate}
          fieldKey="expectedClosureDate"
          inputType="date"
          onSave={onInlineFieldSave}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_BOLD_VALUE_CLASS}
        />

        <InlineMetadataField
          label="DEAL STATUS"
          displayValue={getDealStatusLabel(statusKey)}
          rawValue={statusKey}
          fieldKey="status"
          inputType="select"
          options={DEAL_STATUS_OPTIONS}
          disabled={updatingStatus}
          onSave={onInlineStatusChange ? (_, val) => onInlineStatusChange(val) : undefined}
          labelClassName={DEAL_LABEL_CLASS}
          valueClassName={DEAL_BOLD_VALUE_CLASS}
        />
      </div>
    </section>
  );
};

export default DealSummary;
