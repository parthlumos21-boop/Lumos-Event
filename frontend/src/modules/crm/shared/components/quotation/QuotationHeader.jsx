import React from 'react';
import { Loader2, Upload, X } from 'lucide-react';

export const QuotationHeader = ({
  mode = 'create',
  profileName,
  quotationsCount = 0,
  attachmentCount = 0,
  saving = false,
  disabledGenerate = false,
  onToggleUpload,
  onClose
}) => (
  <div className="sticky top-0 z-10 bg-white px-4 sm:px-5 py-3 border-b border-[#E1E7EF] flex flex-wrap items-center justify-between gap-3 shrink-0">
    <div className="min-w-0">
      <h3 className="text-base sm:text-lg font-bold text-[#202938] leading-tight truncate">
        {mode === 'create' ? 'Generate Quotation' : `Quotations (${quotationsCount})`}
      </h3>
      <p className="text-xs text-[#70798B] truncate mt-0.5">
        Profile Name: <span className="font-semibold text-[#202938]">{profileName || '-'}</span>
      </p>
    </div>

    <div className="flex items-center gap-2 shrink-0">
      {mode === 'create' && (
        <>
          <button
            type="button"
            onClick={onToggleUpload}
            className="px-3 py-1.5 rounded-lg border border-[#E1E7EF] bg-[#F5F7FA] hover:bg-[#edf1f7] text-[#202938] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Upload size={13} className="text-[#32838C]" />
            <span>Upload{attachmentCount > 0 ? ` (${attachmentCount})` : ''}</span>
          </button>
          <button
            type="submit"
            form="quotation-create-form"
            disabled={saving || disabledGenerate}
            className="px-3.5 py-1.5 rounded-lg bg-[#32838C] hover:bg-[#276b73] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
          >
            {saving && <Loader2 size={13} className="animate-spin" />}
            <span>Generate</span>
          </button>
        </>
      )}
      <button
        type="button"
        onClick={onClose}
        className="p-1.5 rounded-lg text-[#70798B] hover:bg-[#F5F7FA] hover:text-[#202938] cursor-pointer"
        aria-label="Close"
      >
        <X size={18} />
      </button>
    </div>
  </div>
);

export default QuotationHeader;
