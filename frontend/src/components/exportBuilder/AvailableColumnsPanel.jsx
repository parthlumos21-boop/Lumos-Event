import React, { useState, useMemo } from 'react';
import { Search, CheckSquare, Square } from 'lucide-react';

export const AvailableColumnsPanel = ({
  fields = [],
  selectedKeys = [],
  onToggleColumn,
  onSelectMultiple,
  onUnselectMultiple
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const groups = Array.from(new Set(fields.map((f) => f.group)));
    return ['All', ...groups];
  }, [fields]);

  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);

  const filteredFields = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return fields.filter((f) => {
      const matchesCat = activeCategory === 'All' || f.group === activeCategory;
      const matchesQuery =
        !q ||
        f.label.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q) ||
        f.group.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [fields, activeCategory, searchQuery]);

  const groupedFields = useMemo(() => {
    const map = new Map();
    for (const f of filteredFields) {
      if (!map.has(f.group)) map.set(f.group, []);
      map.get(f.group).push(f);
    }
    return Array.from(map.entries());
  }, [filteredFields]);

  const visibleKeys = useMemo(() => filteredFields.map((f) => f.key), [filteredFields]);
  const allVisibleSelected =
    visibleKeys.length > 0 && visibleKeys.every((k) => selectedSet.has(k));

  const handleToggleAllVisible = () => {
    if (allVisibleSelected) {
      onUnselectMultiple(visibleKeys);
    } else {
      onSelectMultiple(visibleKeys);
    }
  };

  return (
    <div className="border border-gray-200 rounded-xl bg-gray-50/40 flex flex-col h-[340px]">
      {/* Panel Header */}
      <div className="p-3 border-b border-gray-200 bg-white rounded-t-xl space-y-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-bold text-gray-900">Available Columns</h3>
          <button
            type="button"
            onClick={handleToggleAllVisible}
            disabled={visibleKeys.length === 0}
            className="text-[11px] font-semibold text-[#31747d] hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-40"
          >
            {allVisibleSelected ? <Square size={12} /> : <CheckSquare size={12} />}
            <span>{allVisibleSelected ? 'Unselect All' : 'Select All'}</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search columns..."
            className="w-full pl-8 pr-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none transition-colors"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#31747d] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Column Groups */}
      <div className="p-3 overflow-y-auto space-y-3 flex-1">
        {groupedFields.length === 0 ? (
          <p className="text-xs text-gray-400 italic text-center py-8">
            No matching columns found.
          </p>
        ) : (
          groupedFields.map(([groupName, groupItems]) => (
            <div key={groupName}>
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                {groupName}
              </p>
              <div className="space-y-1">
                {groupItems.map((col) => {
                  const checked = selectedSet.has(col.key);
                  return (
                    <label
                      key={col.key}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                        checked
                          ? 'bg-[#31747d]/5 border-[#31747d]/30 text-gray-900 font-semibold'
                          : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleColumn(col.key)}
                        className="w-3.5 h-3.5 accent-[#31747d] rounded cursor-pointer shrink-0"
                      />
                      <span className="truncate">{col.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AvailableColumnsPanel;
