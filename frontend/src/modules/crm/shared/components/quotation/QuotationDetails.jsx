import React from 'react';
import { History } from 'lucide-react';
import { PRODUCT_CATEGORY_OPTIONS } from '../../constants/crmOptions';
import FormField from './FormField';
import QuotationSection from './QuotationSection';
import QuotationRevisionFields from './QuotationRevisionFields';

export const QuotationDetails = ({
  form,
  onChange,
  revisionContext,
  revisionAmounts,
  onRevisionAmountChange,
  loadingContext = false,
  onOpenHistory
}) => {
  const savedRevisions = revisionContext?.savedRevisions || [];
  const statusLabel = revisionContext?.quotationStatus || 'Open';
  const currentRevLabel = `${form.currentRevision || 'R0'} · ${statusLabel}`;

  return (
    <QuotationSection
      title="Quotation Details"
      rightAction={
        savedRevisions.length > 0 && (
          <button
            type="button"
            onClick={onOpenHistory}
            className="text-[11px] font-semibold text-[#347F88] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <History size={12} />
            <span>Revision History ({savedRevisions.length})</span>
          </button>
        )
      }
    >
      <div className="space-y-2.5">
        <FormField
          label="Quotation Date"
          type="date"
          value={form.quotationDate}
          onChange={(v) => onChange('quotationDate', v)}
        />
        <FormField
          label="Account Name"
          value={form.accountName}
          onChange={(v) => onChange('accountName', v)}
        />
        <FormField
          label="Project Name"
          value={form.projectName}
          onChange={(v) => onChange('projectName', v)}
        />
        <FormField
          label="Contact Person"
          value={form.contactPerson}
          onChange={(v) => onChange('contactPerson', v)}
          placeholder="Contact person"
        />
        <FormField
          label="Product Group"
          type="select"
          value={form.productGroup}
          onChange={(v) => onChange('productGroup', v)}
          options={PRODUCT_CATEGORY_OPTIONS}
          placeholder="Select product group..."
        />
        <FormField
          label="Product Name"
          value={form.productName}
          onChange={(v) => onChange('productName', v)}
          placeholder="Product name"
        />
        <FormField
          label="HSN / SAC Code"
          value={form.hsnCode}
          onChange={(v) => onChange('hsnCode', v)}
          placeholder="e.g. 85371000"
        />
        <FormField
          label="Current Revision"
          value={currentRevLabel}
          onChange={() => {}}
          readOnly
        />

        <QuotationRevisionFields
          revisionContext={revisionContext}
          revisionAmounts={revisionAmounts}
          onRevisionAmountChange={onRevisionAmountChange}
          loading={loadingContext}
        />

        {revisionContext?.latestQuotationId && revisionContext?.nextRevisionAllowed && (
          <FormField
            label="Revision Reason"
            value={form.revisionReason}
            onChange={(v) => onChange('revisionReason', v)}
            placeholder="Reason for next revision"
          />
        )}
      </div>
    </QuotationSection>
  );
};

export default QuotationDetails;
