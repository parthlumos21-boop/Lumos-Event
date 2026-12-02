import React from 'react';
import { Loader2 } from 'lucide-react';

export const QuotationFooter = ({
  amountDisplay,
  currency,
  saving = false,
  isRevision = false,
  onCancel
}) => (
  <div className="sticky bottom-0 z-10 bg-white px-5 py-3.5 border-t border-[#E5E9EF] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
    <div className="flex items-center gap-2">
      <span className="text-xs sm:text-sm font-bold text-[#202938]">
        Estimated Total (incl. GST):
      </span>
      <span className="text-sm sm:text-base font-bold text-[#347F88]">
        {amountDisplay ? `${currency ? `${currency} ` : ''}${amountDisplay}` : '-'}
      </span>
    </div>

    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        className="px-4 py-2 rounded-lg border border-[#E5E9EF] bg-white text-xs font-semibold text-[#202938] hover:bg-[#F7F8FA] cursor-pointer"
      >
        Cancel
      </button>
      <button
        type="submit"
        form="quotation-create-form"
        disabled={saving}
        className="px-5 py-2 rounded-lg bg-[#347F88] hover:bg-[#2a676f] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
      >
        {saving && <Loader2 size={13} className="animate-spin" />}
        <span>{isRevision ? 'Create Revision' : 'Create Quotation'}</span>
      </button>
    </div>
  </div>
);

export default QuotationFooter;
