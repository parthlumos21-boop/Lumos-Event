import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const QuotationSection = ({
  title,
  collapsible = false,
  defaultOpen = true,
  rightAction = null,
  children
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between gap-2 pb-2 mb-3 border-b border-[#E5E9EF]">
        {collapsible ? (
          <button
            type="button"
            onClick={() => setOpen((p) => !p)}
            className="w-full flex items-center justify-between text-left cursor-pointer group"
          >
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#202938] group-hover:text-[#347F88] transition-colors">
              {title}
            </h4>
            <ChevronDown
              size={15}
              className={`text-[#70798B] transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </button>
        ) : (
          <>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#202938]">
              {title}
            </h4>
            {rightAction}
          </>
        )}
      </div>

      {(!collapsible || open) && <div className="min-w-0">{children}</div>}
    </section>
  );
};

export default QuotationSection;
