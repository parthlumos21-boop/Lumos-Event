import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import FilterFieldControl from './FilterControls';
import { countActiveFilters } from './filterUtils';

export const AdvancedFiltersPopup = ({
  isOpen,
  onClose,
  config = [],
  appliedFilters = {},
  facets = {},
  loadingFacets = false,
  onChangeFilters,
  onApply
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const activeCount = useMemo(
    () => countActiveFilters(appliedFilters, config),
    [appliedFilters, config]
  );

  const visibleGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return config;

    return config
      .map((group) => {
        if (group.label.toLowerCase().includes(q)) return group;

        const matchingFields = (group.fields || []).filter((field) => {
          if (field.label.toLowerCase().includes(q)) return true;
          const opts = field.options || (field.facetKey ? facets[field.facetKey] : []) || [];
          return opts.some((o) =>
            String(typeof o === 'string' ? o : o.label || '')
              .toLowerCase()
              .includes(q)
          );
        });

        if (matchingFields.length === 0) return null;
        return { ...group, fields: matchingFields };
      })
      .filter(Boolean);
  }, [config, facets, searchQuery]);

  if (!isOpen) return null;

  const commitFilters = (next) => {
    onChangeFilters?.(next);
    onApply?.(next);
  };

  const handleFieldChange = (key, nextVal) => {
    const updated = { ...(appliedFilters || {}) };
    if (nextVal === undefined) delete updated[key];
    else updated[key] = nextVal;
    commitFilters(updated);
  };

  const getGroupSelectionState = (group) => {
    const fields = group.fields || [];
    let activeFields = 0;
    for (const f of fields) {
      const v = appliedFilters?.[f.key];
      if (Array.isArray(v) ? v.length > 0 : Boolean(v)) activeFields += 1;
    }
    if (activeFields === 0) return 'none';
    if (activeFields === fields.length) return 'all';
    return 'partial';
  };

  const toggleParentGroup = (group) => {
    const state = getGroupSelectionState(group);
    const updated = { ...(appliedFilters || {}) };

    if (state === 'all' || state === 'partial') {
      for (const f of group.fields || []) {
        delete updated[f.key];
      }
    } else {
      for (const f of group.fields || []) {
        if (f.type === 'multi-select') {
          const rawOpts = f.options || (f.facetKey ? facets[f.facetKey] : []) || [];
          const vals = rawOpts.map((o) => (typeof o === 'string' ? o : o.value)).filter(Boolean);
          if (vals.length > 0) updated[f.key] = vals;
        } else if (f.type === 'availability' && f.options?.[0]?.value) {
          updated[f.key] = f.options[0].value;
        }
      }
    }

    commitFilters(updated);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-x-2 bottom-2 z-50 max-h-[80vh] sm:inset-auto sm:absolute sm:right-0 sm:top-full sm:mt-2 w-auto sm:w-[580px] lg:w-[660px] sm:max-h-[76vh] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
    >
      {/* Fixed Header */}
      <div className="px-5 pt-4 pb-3 border-b border-gray-100 shrink-0 space-y-3 bg-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-gray-900">Advanced Filters</h4>
            {loadingFacets && (
              <span className="text-[11px] text-gray-400">Loading...</span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Advanced Filters"
            className="p-1 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search filter values..."
            className="w-full h-9 pl-9 pr-8 border border-gray-200 rounded-xl bg-white text-xs text-gray-800 placeholder:text-gray-400 focus:border-[#31747d] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Filter Groups */}
      <div className="flex-1 overflow-y-auto px-5 py-3 divide-y divide-gray-100">
        {visibleGroups.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-400">
            No filter groups or options match "{searchQuery}".
          </div>
        ) : (
          visibleGroups.map((group) => {
            const inlineFields = (group.fields || []).filter((f) => f.inlineOptions);
            const gridFields = (group.fields || []).filter((f) => !f.inlineOptions);
            const groupState = getGroupSelectionState(group);

            return (
              <section key={group.id} className="py-3.5 first:pt-1 space-y-2.5">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={groupState === 'all'}
                    ref={(el) => {
                      if (el) el.indeterminate = groupState === 'partial';
                    }}
                    onChange={() => toggleParentGroup(group)}
                    className="w-3.5 h-3.5 rounded border-gray-300 accent-[#31747d] cursor-pointer"
                  />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 hover:text-[#31747d]">
                    {group.label}
                  </span>
                </label>

                {inlineFields.map((field) => (
                  <FilterFieldControl
                    key={field.key}
                    field={field}
                    value={appliedFilters?.[field.key]}
                    onChange={handleFieldChange}
                    facets={facets}
                    searchQuery={searchQuery}
                  />
                ))}

                {gridFields.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                    {gridFields.map((field) => (
                      <FilterFieldControl
                        key={field.key}
                        field={field}
                        value={appliedFilters?.[field.key]}
                        onChange={handleFieldChange}
                        facets={facets}
                        searchQuery={searchQuery}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })
        )}
      </div>

      {/* Fixed Footer (Instant background apply — no Apply Filters button needed) */}
      <div className="px-5 py-3 border-t border-gray-100 bg-white flex items-center justify-between gap-3 shrink-0">
        <span className="text-xs text-gray-500 font-medium">
          {activeCount} selected
        </span>
        <button
          type="button"
          onClick={() => commitFilters({})}
          className="text-xs font-bold text-gray-800 hover:text-[#31747d] cursor-pointer"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

export default AdvancedFiltersPopup;
