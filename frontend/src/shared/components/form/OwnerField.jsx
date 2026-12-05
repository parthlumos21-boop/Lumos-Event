import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import clsx from 'clsx';

const getInitials = (name) => {
  if (!name) return '?';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * Equal-dimension (100% width, 44px height, 8px radius, 30x30px avatar)
 * owner field supporting both readOnly and searchable selectable modes.
 */
export const OwnerField = ({
  mode = 'readOnly',
  label,
  required = false,
  ownerName = '',
  subLabel = '',
  placeholder = 'Select employee',
  options = [],
  value = '',
  onChange,
  searchPlaceholder = 'Search employee...'
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => (opt.label || '').toLowerCase().includes(q));
  }, [options, search]);

  const displayName = mode === 'readOnly' ? ownerName : selectedOption?.label || '';

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {mode === 'readOnly' ? (
        <div className="w-full h-[44px] px-3 rounded-[8px] border border-[#E2E6E7] bg-[#F8FAFC] flex items-center gap-2.5">
          <div className="w-[30px] h-[30px] rounded-full bg-[#31747d]/15 text-[#31747d] flex items-center justify-center text-[11px] font-bold shrink-0">
            {getInitials(displayName)}
          </div>
          <div className="min-w-0 leading-tight">
            <p className="text-[13px] font-medium text-gray-900 truncate">
              {displayName || 'Unassigned'}
            </p>
            {subLabel && <p className="text-[11px] text-gray-500 truncate">{subLabel}</p>}
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className={clsx(
              'w-full h-[44px] px-3 rounded-[8px] border bg-white flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer',
              open
                ? 'border-[#31747d] ring-2 ring-[#31747d]/15'
                : 'border-[#E2E6E7] hover:border-gray-300'
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={clsx(
                  'w-[30px] h-[30px] rounded-full flex items-center justify-center text-[11px] font-bold shrink-0',
                  displayName
                    ? 'bg-[#31747d] text-white'
                    : 'bg-gray-100 text-gray-400'
                )}
              >
                {displayName ? getInitials(displayName) : '?'}
              </div>
              <span
                className={clsx(
                  'text-[13px] truncate',
                  displayName ? 'font-medium text-gray-900' : 'text-gray-400'
                )}
              >
                {displayName || placeholder}
              </span>
            </div>
            <ChevronDown
              size={15}
              className={clsx(
                'text-gray-400 shrink-0 transition-transform duration-150',
                open && 'rotate-180 text-[#31747d]'
              )}
            />
          </button>

          {open && (
            <div className="absolute left-0 right-0 mt-1 z-30 bg-white border border-[#E2E6E7] rounded-[8px] shadow-lg overflow-hidden">
              <div className="p-2 border-b border-gray-100 flex items-center gap-2">
                <Search size={14} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  autoFocus
                  className="w-full text-[13px] text-gray-800 placeholder-gray-400 focus:outline-none"
                />
              </div>
              <div className="max-h-48 overflow-y-auto py-1">
                {filteredOptions.length === 0 ? (
                  <p className="px-3 py-2 text-[12px] text-gray-400 text-center">
                    No matching employees
                  </p>
                ) : (
                  filteredOptions.map((opt) => {
                    const isSelected = opt.value === value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          onChange?.(opt.value);
                          setOpen(false);
                          setSearch('');
                        }}
                        className={clsx(
                          'w-full px-3 py-2 flex items-center gap-2.5 text-left text-[13px] transition-colors cursor-pointer',
                          isSelected
                            ? 'bg-[#E9F0F0] text-[#31747d] font-semibold'
                            : 'text-gray-700 hover:bg-gray-50'
                        )}
                      >
                        <div className="w-[26px] h-[26px] rounded-full bg-[#31747d]/15 text-[#31747d] flex items-center justify-center text-[10px] font-bold shrink-0">
                          {getInitials(opt.label)}
                        </div>
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default OwnerField;
