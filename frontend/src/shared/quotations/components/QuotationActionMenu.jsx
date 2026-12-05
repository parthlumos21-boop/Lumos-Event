import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Eye, FilePlus2, History } from 'lucide-react';

export const QuotationActionMenu = ({
  row,
  onGenerateQuotation,
  onCloneQuotation,
  onOpenRevisions,
  onViewQuotation
}) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, maxHeight: 260 });
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 200;
    const top = rect.bottom + 4;
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - menuWidth - 8);
    const maxHeight = Math.max(160, window.innerHeight - top - 12);
    setCoords({ top, left, maxHeight });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    const handleScrollOrResize = () => setOpen(false);

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open, updatePosition]);

  const run = (fn) => (e) => {
    e.stopPropagation();
    setOpen(false);
    fn?.(row);
  };

  return (
    <div className="relative inline-block">
      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="px-2.5 py-1 rounded-lg bg-[#31747d] hover:bg-[#275e65] text-white font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-xs"
        title="Quotation Actions"
      >
        {row.quotationNumber}
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              maxHeight: `${coords.maxHeight}px`,
              overflowY: 'auto',
              zIndex: 9999
            }}
            className="w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 text-xs text-gray-700"
          >
            <button
              type="button"
              onClick={run(onGenerateQuotation)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <FilePlus2 size={13} className="text-[#31747d]" />
              <span>Generate Quotation</span>
            </button>

            <button
              type="button"
              onClick={run(onCloneQuotation)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <Copy size={13} className="text-[#31747d]" />
              <span>Clone Quotation</span>
            </button>

            <button
              type="button"
              onClick={run(onOpenRevisions)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <History size={13} className="text-[#31747d]" />
              <span>Revision History</span>
            </button>

            <button
              type="button"
              onClick={run(onViewQuotation)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <Eye size={13} className="text-[#31747d]" />
              <span>View Quotation</span>
            </button>
          </div>,
          document.body
        )}
    </div>
  );
};

export default QuotationActionMenu;
