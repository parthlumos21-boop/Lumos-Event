import React from 'react';
import { Loader2, X } from 'lucide-react';

export const QuotationHeader = ({
  mode = 'create',
  profileName,
  quotationsCount = 0,
  saving = false,
  onClose
}) => (
  <div className="sticky top-0 z-10 bg-white px-5 py-3.5 border-b border-[#E5E9EF] flex items-center justify-between gap-3 shrink-0">
    <div className="min-w-0">
      <h3 className="text-base sm:text-lg font-bold text-[#202938] leading-tight truncate">
        {mode === 'create' ? 'Generate Quotation' : `Quotations (${quotationsCount})`}
      </h3>
      <p className="text-xs text-[#70798B] truncate mt-0.5">
        Profile Name: <span className="font-medium text-[#202938]">{profileName || '-'}</span>
      </p>
    </div>

    <div className="flex items-center gap-2 shrink-0">
      {mode === 'create' && (
        <button
          type="submit"
          form="quotation-create-form"
          disabled={saving}
          className="px-3.5 py-1.5 rounded-lg bg-[#347F88] hover:bg-[#2a676f] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
        >
          {saving && <Loader2 size={13} className="animate-spin" />}
          <span>Generate</span>
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        className="p-1.5 rounded-lg text-[#70798B] hover:bg-[#F7F8FA] hover:text-[#202938] cursor-pointer"
        aria-label="Close"
      >
        <X size={18} />
      </button>
    </div>
  </div>
);

export default QuotationHeader;
