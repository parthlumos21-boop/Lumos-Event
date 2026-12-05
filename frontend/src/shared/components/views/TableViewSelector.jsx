import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Columns3, Plus, Settings2 } from 'lucide-react';
import { SYSTEM_DEFAULT_VIEW_ID } from '../../hooks/useTableViews';

export const TableViewSelector = ({
  views = [],
  activeViewId = SYSTEM_DEFAULT_VIEW_ID,
  activeView = null,
  onSelectView,
  onCreateNew,
  onManageViews
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const activeLabel = activeView ? activeView.viewName : 'Default View';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-semibold border transition-all cursor-pointer max-w-[190px] ${
          activeView
            ? 'bg-[#31747d]/10 text-[#31747d] border-[#31747d]/40'
            : 'bg-white text-gray-700 border-gray-200/90 hover:bg-gray-50 hover:border-gray-300'
        }`}
        title={activeLabel}
      >
        <Columns3 size={14} className={activeView ? 'text-[#31747d] shrink-0' : 'text-gray-500 shrink-0'} />
        <span className="truncate">{activeLabel}</span>
        <ChevronDown size={13} className="text-gray-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 sm:right-0 sm:left-auto top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 py-1.5 z-50 text-xs">
          <div className="px-3 py-2 border-b border-gray-100 flex items-center justify-between">
            <span className="font-bold text-gray-800">Table Views</span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onManageViews?.();
              }}
              title="Manage My Views"
              className="p-1 rounded-md text-gray-400 hover:text-[#31747d] hover:bg-gray-100 cursor-pointer"
            >
              <Settings2 size={13} />
            </button>
          </div>

          <div className="max-h-56 overflow-y-auto py-1">
            <button
              type="button"
              onClick={() => {
                onSelectView?.(SYSTEM_DEFAULT_VIEW_ID);
                setOpen(false);
              }}
              className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-gray-50 cursor-pointer ${
                activeViewId === SYSTEM_DEFAULT_VIEW_ID ? 'text-[#31747d] font-semibold bg-[#31747d]/5' : 'text-gray-700'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Check
                  size={13}
                  className={activeViewId === SYSTEM_DEFAULT_VIEW_ID ? 'opacity-100 text-[#31747d]' : 'opacity-0'}
                />
                <span>Default View</span>
              </span>
              <span className="text-[10px] text-gray-400 uppercase font-semibold">System</span>
            </button>

            {views.map((view) => {
              const isSelected = view.id === activeViewId;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => {
                    onSelectView?.(view.id);
                    setOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-gray-50 cursor-pointer ${
                    isSelected ? 'text-[#31747d] font-semibold bg-[#31747d]/5' : 'text-gray-700'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Check
                      size={13}
                      className={isSelected ? 'opacity-100 text-[#31747d] shrink-0' : 'opacity-0 shrink-0'}
                    />
                    <span className="truncate">{view.viewName}</span>
                  </span>
                  {view.isDefault && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#31747d]/10 text-[#31747d] font-semibold shrink-0">
                      Default
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-gray-100 pt-1 mt-1">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onCreateNew?.();
              }}
              className="w-full px-3 py-2 text-left text-[#31747d] font-semibold hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <Plus size={13} />
              <span>Create New View</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onManageViews?.();
              }}
              className="w-full px-3 py-2 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
            >
              <Settings2 size={13} className="text-[#31747d]" />
              <span>Manage My Views</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableViewSelector;
