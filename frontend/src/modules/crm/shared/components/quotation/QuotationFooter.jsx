import React from 'react';

export const QuotationFooter = ({ amountDisplay, currency = 'INR' }) => (
  <div className="sticky bottom-0 z-10 bg-white px-4 sm:px-5 py-3 border-t border-[#E1E7EF] flex items-center justify-between gap-3 shrink-0">
    <div className="flex items-center gap-2">
      <span className="text-xs font-bold uppercase tracking-wider text-[#202938]">
        ESTIMATED TOTAL (incl. GST):
      </span>
      <span className="text-sm sm:text-base font-bold text-[#32838C] font-mono">
        {amountDisplay ? `${currency === 'INR' ? '₹' : `${currency} `}${amountDisplay}` : '₹0'}
      </span>
    </div>
  </div>
);

export default QuotationFooter;
