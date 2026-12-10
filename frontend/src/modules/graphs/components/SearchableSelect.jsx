import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';

export const SearchableSelect = ({
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  searchPlaceholder = 'Search...'
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const selectedLabel = useMemo(
    () => options.find((o) => o.value === value)?.label || placeholder,
    [options, value, placeholder]
  );

  const filtered = useMemo(
    () =>
      options.filter((o) =>
        String(o.label || '').toLowerCase().includes(query.trim().toLowerCase())
      ),
    [options, query]
  );

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((p) => !p);
          setQuery('');
        }}
        className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-[12px] text-gray-800 flex items-center justify-between gap-2 hover:border-[#31747d]/50 cursor-pointer"
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown size={13} className="text-gray-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
          <div className="p-1.5 border-b border-gray-100 relative">
            <Search size={12} className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-7 pl-7 pr-2 border border-gray-200 rounded text-[11px] focus:outline-none focus:border-[#31747d]"
            />
          </div>
          <div className="max-h-44 overflow-y-auto p-1 space-y-0.5">
            {filtered.length === 0 ? (
              <p className="text-[11px] text-gray-400 text-center py-2">No matches</p>
            ) : (
              filtered.map((o) => {
                const active = o.value === value;
                return (
                  <button
                    key={String(o.value)}
                    type="button"
                    onClick={() => {
                      onChange(o.value);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-2 py-1.5 rounded text-[11px] cursor-pointer ${
                      active
                        ? 'bg-[#E9F0F0] text-[#31747d] font-semibold'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
