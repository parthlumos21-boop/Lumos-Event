import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BellPlus,
  ChevronDown,
  Eye,
  FilePlus2,
  FolderCheck,
  RefreshCw,
  Settings2,
  SlidersHorizontal,
  Trash2
} from 'lucide-react';

export const DealNumberMenu = ({
  deal,
  canReassign = false,
  canDelete = false,
  onViewDeal,
  onViewConvertedDeal,
  onManageDeal,
  onAddReminder,
  onChangeStatus,
  onGenerateQuotation,
  onReassignDeal,
  onDeleteDeal
}) => {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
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

  const id = deal?.id || deal?._id;
  const run = (fn) => (e) => {
    e.stopPropagation();
    setOpen(false);
    fn?.(deal, id);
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
        className="px-2.5 py-1 rounded-md bg-[#31747d] text-white hover:bg-[#275e65] font-mono font-bold text-[11px] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shadow-2xs"
      >
        <span>{deal?.dealNumber || '-'}</span>
        <ChevronDown size={11} />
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
              maxHeight: `${coords.maxHeight || 320}px`,
              overflowY: 'auto',
              zIndex: 9999
            }}
            className="w-50 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 text-xs text-gray-700"
          >
            <button
              type="button"
              onClick={run(onViewDeal)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <Eye size={13} className="text-[#31747d]" />
              <span>View Deal</span>
            </button>

            {deal?.poConverted && (
              <button
                type="button"
                onClick={run(onViewConvertedDeal || onViewDeal)}
                className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
              >
                <FolderCheck size={13} className="text-emerald-600" />
                <span>View Converted Deal</span>
              </button>
            )}

            <button
              type="button"
              onClick={run(onManageDeal || onViewDeal)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <Settings2 size={13} className="text-gray-500" />
              <span>Manage Deal</span>
            </button>

            <button
              type="button"
              onClick={run(onAddReminder)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <BellPlus size={13} className="text-amber-600" />
              <span>Add Reminder</span>
            </button>

            <button
              type="button"
              onClick={run(onChangeStatus)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal size={13} className="text-indigo-600" />
              <span>Change Status</span>
            </button>

            <button
              type="button"
              onClick={run(onGenerateQuotation)}
              className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <FilePlus2 size={13} className="text-[#31747d]" />
              <span>Generate Quotation</span>
            </button>

            {canReassign && (
              <button
                type="button"
                onClick={run(onReassignDeal)}
                className="w-full px-3 py-1.5 text-left hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw size={13} className="text-[#31747d]" />
                <span>Re-Assign Deal</span>
              </button>
            )}

            {canDelete && (
              <button
                type="button"
                onClick={run(onDeleteDeal)}
                className="w-full px-3 py-1.5 text-left hover:bg-red-50 text-red-600 flex items-center gap-2 border-t border-gray-100 mt-1 pt-1.5 cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Delete Deal</span>
              </button>
            )}
          </div>,
          document.body
        )}
    </div>
  );
};

export default DealNumberMenu;
