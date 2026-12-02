import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ChevronDown, Search, X, Check, Loader2 } from 'lucide-react';

/**
 * Reusable, lightweight, keyboard-accessible searchable dropdown (single & multi-select).
 * Options can be strings or `{ value, label }` objects.
 */
export const SearchableSelect = ({
  label = '',
  required = false,
  error = '',
  labelClassName = '',
  triggerClassName = '',
  options = [],
  value,
  onChange,
  multiple = false,
  placeholder = 'Select...',
  searchPlaceholder = 'Search...',
  loading = false,
  emptyText = 'No options found',
  disabled = false,
  className = ''
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);

  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'object' && opt !== null
          ? { value: String(opt.value), label: String(opt.label ?? opt.value) }
          : { value: String(opt), label: String(opt) }
      ),
    [options]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [normalizedOptions, query]);

  const selectedArray = useMemo(() => {
    if (multiple) {
      return Array.isArray(value) ? value.map(String) : [];
    }
    return value !== undefined && value !== null && String(value) !== '' ? [String(value)] : [];
  }, [value, multiple]);

  const selectedSet = useMemo(() => new Set(selectedArray), [selectedArray]);

  const labelMap = useMemo(
    () => new Map(normalizedOptions.map((o) => [o.value, o.label])),
    [normalizedOptions]
  );

  useEffect(() => {
    if (!open) return;
    setHighlightIdx(0);
    const timer = setTimeout(() => searchInputRef.current?.focus(), 0);

    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  const handleToggleOption = (optVal) => {
    if (multiple) {
      const next = selectedSet.has(optVal)
        ? selectedArray.filter((v) => v !== optVal)
        : [...selectedArray, optVal];
      onChange?.(next);
    } else {
      onChange?.(selectedSet.has(optVal) ? '' : optVal);
      setOpen(false);
      setQuery('');
    }
  };

  const handleClearAll = (e) => {
    e?.stopPropagation();
    onChange?.(multiple ? [] : '');
  };

  const handleSelectAllFiltered = () => {
    if (!multiple) return;
    const allFilteredSelected =
      filteredOptions.length > 0 && filteredOptions.every((o) => selectedSet.has(o.value));

    if (allFilteredSelected) {
      const removeSet = new Set(filteredOptions.map((o) => o.value));
      onChange?.(selectedArray.filter((v) => !removeSet.has(v)));
    } else {
      const next = new Set(selectedArray);
      filteredOptions.forEach((o) => next.add(o.value));
      onChange?.(Array.from(next));
    }
  };

  const handleKeyDown = (e) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        if (!disabled) setOpen(true);
      }
      return;
    }

    if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) => (filteredOptions.length ? (prev + 1) % filteredOptions.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) =>
        filteredOptions.length ? (prev - 1 + filteredOptions.length) % filteredOptions.length : 0
      );
    } else if (e.key === 'Enter' && filteredOptions[highlightIdx]) {
      e.preventDefault();
      handleToggleOption(filteredOptions[highlightIdx].value);
    }
  };

  const allFilteredSelected =
    multiple && filteredOptions.length > 0 && filteredOptions.every((o) => selectedSet.has(o.value));

  return (
    <div ref={containerRef} className={`relative ${className}`} onKeyDown={handleKeyDown}>
      {label && (
        <label
          className={
            labelClassName ||
            'block text-sm font-medium mb-1.5 text-gray-700 font-sans'
          }
        >
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        className={`w-full rounded-xl border transition-colors flex items-center justify-between gap-1.5 cursor-pointer disabled:opacity-50 focus:outline-none ${
          triggerClassName ||
          'min-h-[34px] px-2.5 py-1.5 bg-gray-50 border-gray-200 text-xs text-gray-800 hover:bg-white focus:bg-white focus:border-[#31747d]'
        } ${error ? 'border-red-500' : ''}`}
      >
        <div className="flex-1 min-w-0 text-left truncate">
          {selectedArray.length === 0 ? (
            <span className="text-gray-400">{placeholder}</span>
          ) : multiple ? (
            <div className="flex items-center gap-1 overflow-hidden">
              <span className="px-1.5 py-0.5 rounded-md bg-[#31747d]/10 text-[#31747d] font-semibold text-[11px] truncate max-w-[140px]">
                {labelMap.get(selectedArray[0]) || selectedArray[0]}
              </span>
              {selectedArray.length > 1 && (
                <span className="text-[11px] font-bold text-[#31747d] shrink-0">
                  +{selectedArray.length - 1}
                </span>
              )}
            </div>
          ) : (
            <span className="font-medium text-gray-800 truncate block">
              {labelMap.get(selectedArray[0]) || selectedArray[0]}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {selectedArray.length > 0 && !disabled && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear selection"
              onClick={handleClearAll}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleClearAll(e);
                }
              }}
              className="p-0.5 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <X size={12} />
            </span>
          )}
          <ChevronDown
            size={14}
            className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {open && (
        <div
          role="listbox"
          aria-multiselectable={multiple}
          className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden"
        >
          {/* Search Input Inside Dropdown */}
          <div className="p-2 border-b border-gray-100 bg-gray-50/60">
            <div className="relative">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHighlightIdx(0);
                }}
                placeholder={searchPlaceholder}
                className="w-full pl-7 pr-2.5 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-800 focus:border-[#31747d] focus:outline-none"
              />
            </div>

            {multiple && filteredOptions.length > 0 && !loading && (
              <div className="flex items-center justify-between mt-1.5 px-0.5">
                <button
                  type="button"
                  onClick={handleSelectAllFiltered}
                  className="text-[11px] font-semibold text-[#31747d] hover:underline cursor-pointer"
                >
                  {allFilteredSelected ? 'Unselect All' : 'Select All'}
                </button>
                {selectedArray.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[11px] font-semibold text-gray-500 hover:text-red-500 cursor-pointer"
                  >
                    Clear ({selectedArray.length})
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Options List */}
          <div className="max-h-48 overflow-y-auto p-1">
            {loading ? (
              <div className="py-4 flex items-center justify-center gap-1.5 text-xs text-gray-400">
                <Loader2 size={13} className="animate-spin" />
                <span>Loading...</span>
              </div>
            ) : filteredOptions.length === 0 ? (
              <p className="py-4 text-center text-xs text-gray-400 italic">{emptyText}</p>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = selectedSet.has(opt.value);
                const isHighlighted = idx === highlightIdx;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => handleToggleOption(opt.value)}
                    className={`w-full px-2.5 py-1.5 rounded-lg text-xs text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#31747d]/10 text-[#31747d] font-semibold'
                        : isHighlighted
                        ? 'bg-gray-100 text-gray-900'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check size={13} className="text-[#31747d] shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default SearchableSelect;
