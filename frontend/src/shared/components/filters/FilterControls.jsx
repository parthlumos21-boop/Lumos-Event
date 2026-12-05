import React, { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { DATE_PRESETS, resolveDatePreset } from './filterUtils';

export const FilterFieldControl = ({ field, value, onChange, facets = {}, searchQuery = '' }) => {
  const [expanded, setExpanded] = useState(false);
  const q = searchQuery.trim().toLowerCase();

  if (field.type === 'multi-select') {
    const rawOptions = field.options || (field.facetKey ? facets[field.facetKey] : []) || [];
    const normalized = rawOptions.map((o) =>
      typeof o === 'string' ? { value: o, label: o, count: undefined } : o
    );
    const selected = Array.isArray(value) ? value : [];
    const toggle = (optVal) => {
      const exists = selected.includes(optVal);
      const next = exists ? selected.filter((v) => v !== optVal) : [...selected, optVal];
      onChange(field.key, next.length > 0 ? next : undefined);
    };

    if (field.inlineOptions) {
      const visible = q && !field.label.toLowerCase().includes(q)
        ? normalized.filter((o) => String(o.label || '').toLowerCase().includes(q))
        : normalized;

      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
          {visible.map((opt) => {
            const checked = selected.includes(opt.value);
            return (
              <label
                key={opt.value}
                className="flex items-center justify-between gap-2 py-1 text-xs text-gray-700 hover:text-gray-900 cursor-pointer"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(opt.value)}
                    className="w-4 h-4 rounded border-gray-300 accent-[#31747d] cursor-pointer shrink-0"
                  />
                  <span className={`truncate ${checked ? 'font-semibold text-gray-900' : ''}`}>
                    {opt.label}
                  </span>
                </span>
                <span className="text-[11px] font-mono text-gray-400 shrink-0">
                  {typeof opt.count === 'number' ? opt.count : '—'}
                </span>
              </label>
            );
          })}
        </div>
      );
    }

    const totalCount = normalized.reduce((acc, o) => acc + (typeof o.count === 'number' ? o.count : 0), 0);
    const hasMatchInOptions = q && normalized.some((o) => String(o.label || '').toLowerCase().includes(q));
    const isOpen = expanded || Boolean(hasMatchInOptions) || selected.length > 0;

    return (
      <div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-2 py-1.5 text-xs text-gray-700 hover:text-gray-900 cursor-pointer text-left"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <input
              type="checkbox"
              readOnly
              checked={selected.length > 0}
              className="w-4 h-4 rounded border-gray-300 accent-[#31747d] pointer-events-none shrink-0"
            />
            <span className={`truncate ${selected.length > 0 ? 'font-semibold text-[#31747d]' : ''}`}>
              {field.label}
              {selected.length > 0 ? ` (${selected.length})` : ''}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-400 shrink-0">
            <span>{totalCount > 0 ? totalCount : '—'}</span>
            {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        </button>

        {isOpen && (
          <div className="pl-6 pr-1 pt-1 pb-2 space-y-1 max-h-40 overflow-y-auto">
            {normalized.length === 0 ? (
              <p className="text-[11px] text-gray-400 italic">No options available</p>
            ) : (
              normalized
                .filter((o) => !q || field.label.toLowerCase().includes(q) || String(o.label || '').toLowerCase().includes(q))
                .map((opt) => {
                  const checked = selected.includes(opt.value);
                  return (
                    <label
                      key={opt.value}
                      className="flex items-center justify-between gap-2 py-0.5 text-[11px] text-gray-700 hover:text-gray-900 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(opt.value)}
                          className="w-3.5 h-3.5 rounded border-gray-300 accent-[#31747d] cursor-pointer shrink-0"
                        />
                        <span className="truncate">{opt.label}</span>
                      </span>
                      <span className="font-mono text-gray-400 shrink-0">
                        {typeof opt.count === 'number' ? opt.count : '—'}
                      </span>
                    </label>
                  );
                })
            )}
          </div>
        )}
      </div>
    );
  }

  if (field.type === 'availability') {
    const availCounts = field.availabilityFacetKey ? facets?.availability?.[field.availabilityFacetKey] : null;
    const options = field.options || [];
    const hasSelection = Boolean(value);
    const isOpen = expanded || hasSelection;

    return (
      <div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-2 py-1.5 text-xs text-gray-700 hover:text-gray-900 cursor-pointer text-left"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <input
              type="checkbox"
              readOnly
              checked={hasSelection}
              className="w-4 h-4 rounded border-gray-300 accent-[#31747d] pointer-events-none shrink-0"
            />
            <span className={`truncate ${hasSelection ? 'font-semibold text-[#31747d]' : ''}`}>
              {field.label}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-400 shrink-0">
            <span>—</span>
            {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        </button>

        {isOpen && (
          <div className="pl-6 pt-1 pb-2 flex flex-wrap gap-2">
            {options.map((opt) => {
              const active = value === opt.value;
              const count =
                availCounts && opt.countKey && typeof availCounts[opt.countKey] === 'number'
                  ? availCounts[opt.countKey]
                  : undefined;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange(field.key, active ? undefined : opt.value)}
                  className={`px-2.5 py-1 rounded-md border text-[11px] cursor-pointer transition-colors ${
                    active
                      ? 'border-[#31747d] bg-[#31747d]/10 text-[#31747d] font-semibold'
                      : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {opt.label} {typeof count === 'number' ? `(${count})` : ''}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (field.type === 'text') {
    const hasVal = Boolean(value && String(value).trim());
    const isOpen = expanded || hasVal;
    return (
      <div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-2 py-1.5 text-xs text-gray-700 hover:text-gray-900 cursor-pointer text-left"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <input
              type="checkbox"
              readOnly
              checked={hasVal}
              className="w-4 h-4 rounded border-gray-300 accent-[#31747d] pointer-events-none shrink-0"
            />
            <span className={`truncate ${hasVal ? 'font-semibold text-[#31747d]' : ''}`}>
              {field.label}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-400 shrink-0">
            <span>—</span>
            {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        </button>
        {isOpen && (
          <div className="pl-6 pt-1 pb-2">
            <input
              type="text"
              value={value || ''}
              onChange={(e) => onChange(field.key, e.target.value || undefined)}
              placeholder={field.placeholder || `Search ${field.label}...`}
              className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#31747d] focus:outline-none"
            />
          </div>
        )}
      </div>
    );
  }

  if (field.type === 'numeric-range') {
    const current = value || {};
    const updatePart = (part, raw) => {
      const next = { ...current, [part]: raw === '' ? '' : raw };
      if ((next.min === '' || next.min === undefined) && (next.max === '' || next.max === undefined)) {
        onChange(field.key, undefined);
      } else {
        onChange(field.key, next);
      }
    };

    return (
      <div className="space-y-1">
        <span className="block text-xs font-medium text-gray-700">{field.label}</span>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            value={current.min ?? ''}
            onChange={(e) => updatePart('min', e.target.value)}
            placeholder="Min"
            className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-xs text-gray-800 focus:border-[#31747d] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={current.max ?? ''}
            onChange={(e) => updatePart('max', e.target.value)}
            placeholder="Max"
            className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-xs text-gray-800 focus:border-[#31747d] focus:outline-none"
          />
        </div>
      </div>
    );
  }

  if (field.type === 'date-range') {
    const current = value || {};
    const hasDates = Boolean(current.from || current.to);
    const isOpen = expanded || hasDates;
    const updateDate = (part, raw) => {
      const next = { ...current, [part]: raw, preset: 'custom' };
      if (!next.from && !next.to) onChange(field.key, undefined);
      else onChange(field.key, next);
    };

    return (
      <div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center justify-between gap-2 py-1.5 text-xs text-gray-700 hover:text-gray-900 cursor-pointer text-left"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <input
              type="checkbox"
              readOnly
              checked={hasDates}
              className="w-4 h-4 rounded border-gray-300 accent-[#31747d] pointer-events-none shrink-0"
            />
            <span className={`truncate ${hasDates ? 'font-semibold text-[#31747d]' : ''}`}>
              {field.label}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-400 shrink-0">
            <span>{hasDates ? 'Active' : '—'}</span>
            {isOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </span>
        </button>

        {isOpen && (
          <div className="pl-6 pt-1 pb-2 space-y-1.5">
            <div className="flex flex-wrap gap-1">
              {DATE_PRESETS.map((p) => {
                const active = current.preset === p.value;
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => onChange(field.key, active ? undefined : resolveDatePreset(p.value))}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium border cursor-pointer transition-colors ${
                      active
                        ? 'border-[#31747d] bg-[#31747d] text-white'
                        : 'border-gray-200 bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={current.from || ''}
                onChange={(e) => updateDate('from', e.target.value)}
                className="w-full h-8 px-2 border border-gray-200 rounded-lg bg-white text-xs text-gray-800 accent-[#31747d] focus:border-[#31747d] focus:outline-none"
              />
              <input
                type="date"
                value={current.to || ''}
                onChange={(e) => updateDate('to', e.target.value)}
                className="w-full h-8 px-2 border border-gray-200 rounded-lg bg-white text-xs text-gray-800 accent-[#31747d] focus:border-[#31747d] focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default FilterFieldControl;
