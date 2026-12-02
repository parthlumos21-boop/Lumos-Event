import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export const ActionDropdown = ({ label = 'Actions', items = [] }) => {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((prev) => (items.length ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[activeIdx]) {
        e.preventDefault();
        const item = items[activeIdx];
        if (!item.disabled) {
          item.onClick?.();
          setOpen(false);
        }
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, items, activeIdx]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setActiveIdx(0);
          setOpen((prev) => !prev);
        }}
        className="px-3.5 py-2 rounded-xl bg-[#31747d] text-white text-xs font-semibold hover:bg-[#275e65] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
      >
        <span>{label}</span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-52 bg-white border border-gray-200 rounded-xl shadow-lg py-1.5 z-50"
        >
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key || item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => {
                  if (item.disabled) return;
                  item.onClick?.();
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-xs text-left flex items-center gap-2.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  activeIdx === idx
                    ? 'bg-[#31747d]/10 text-[#31747d] font-semibold'
                    : 'text-gray-700 hover:bg-gray-50 font-medium'
                }`}
              >
                {Icon && <Icon size={14} className="shrink-0 text-[#31747d]" />}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActionDropdown;
