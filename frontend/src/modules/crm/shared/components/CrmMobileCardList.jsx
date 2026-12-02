import React, { useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { formatCRMDate } from '../constants/crmOptions';

export const CrmMobileCardList = ({
  items = [],
  searchFields = [],
  mapCard,
  onViewItem,
  emptyMessage = 'No records match your column filters.'
}) => {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [columnFilters, setColumnFilters] = useState({});
  const [expandedIds, setExpandedIds] = useState({});

  const hasActiveFilters = useMemo(
    () => Object.values(columnFilters).some((v) => String(v || '').trim() !== ''),
    [columnFilters]
  );

  const filteredItems = useMemo(() => {
    if (!hasActiveFilters) return items;
    return items.filter((row) =>
      searchFields.every(({ key, getValue }) => {
        const needle = String(columnFilters[key] || '').trim().toLowerCase();
        if (!needle) return true;
        const raw = getValue ? getValue(row) : row?.[key];
        return String(raw || '').toLowerCase().includes(needle);
      })
    );
  }, [items, searchFields, columnFilters, hasActiveFilters]);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="lg:hidden divide-y divide-gray-100">
      {/* Mobile Column Search Toggle Bar */}
      <div className="p-3 bg-gray-50/70 border-b border-gray-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMobileSearchOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#31747d] cursor-pointer"
        >
          <Search size={13} />
          <span>Search by Column</span>
          <ChevronDown
            size={12}
            className={`transition-transform ${mobileSearchOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => setColumnFilters({})}
            className="text-[11px] text-rose-600 font-semibold cursor-pointer hover:underline"
          >
            Clear Filters
          </button>
        )}
      </div>

      {mobileSearchOpen && (
        <div className="p-3 bg-gray-50/90 border-b border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {searchFields.map((field) => (
            <div key={field.key} className="relative">
              <Search size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={columnFilters[field.key] || ''}
                onChange={(e) =>
                  setColumnFilters((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                placeholder={`Search ${field.label}...`}
                className="w-full pl-7 pr-6 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#31747d]"
              />
              {columnFilters[field.key] && (
                <button
                  type="button"
                  onClick={() => setColumnFilters((prev) => ({ ...prev, [field.key]: '' }))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer"
                >
                  <X size={11} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {filteredItems.length === 0 ? (
        <div className="p-8 text-center text-gray-500 text-xs italic">{emptyMessage}</div>
      ) : (
        filteredItems.map((row, idx) => {
          const card = mapCard(row);
          const id = card.id || row._id || idx;
          const isExpanded = Boolean(expandedIds[id]);

          return (
            <div key={id} className="p-4 bg-white transition-colors space-y-2.5">
              {/* Top Row: ID, Title/Subtitle, Stage Pill */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="text-xs font-mono font-medium text-gray-400 pt-0.5 shrink-0">
                    {card.code || '-'}
                  </span>
                  <div className="min-w-0">
                    <h4
                      onClick={() => onViewItem?.(id)}
                      className="text-sm font-bold text-gray-900 hover:text-[#31747d] cursor-pointer truncate"
                    >
                      {card.title || '-'}
                    </h4>
                    {card.subtitle && (
                      <p className="text-[11px] text-gray-500 truncate">{card.subtitle}</p>
                    )}
                  </div>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${card.stageInfo.badge}`}
                >
                  {card.stageInfo.label}
                </span>
              </div>

              {/* Quick Summary Line */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                {card.quickDate && (
                  <span className="font-mono text-[#007788] font-semibold flex items-center gap-1.5">
                    <span>📅</span>
                    <span>{formatCRMDate(card.quickDate)}</span>
                  </span>
                )}
                {card.quickValue && (
                  <span className="font-semibold text-gray-800">{card.quickValue}</span>
                )}
                {card.phone && (
                  <a
                    href={`tel:${card.phone}`}
                    className="hover:text-[#31747d] flex items-center gap-1 font-mono"
                  >
                    <span>📞</span>
                    <span>{card.phone}</span>
                  </a>
                )}
              </div>

              {/* Expandable Details */}
              {isExpanded && (
                <div className="pt-2 border-t border-gray-100 text-xs space-y-2">
                  <div className="space-y-1.5 text-[11px] text-gray-600">
                    {card.details
                      .filter((d) => d.value !== null && d.value !== undefined && d.value !== '')
                      .map((d) => (
                        <div key={d.label}>
                          <span className="font-semibold text-gray-500">{d.label}:</span> {d.value}
                        </div>
                      ))}

                    <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1.5 border-t border-gray-100">
                      <span>{card.footerLeft}</span>
                      <span>{card.footerRight}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onViewItem?.(id)}
                    className="w-full py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl text-xs text-center cursor-pointer"
                  >
                    View Profile
                  </button>
                </div>
              )}

              {/* Toggle Expand */}
              <button
                type="button"
                onClick={() => toggleExpand(id)}
                className="text-[11px] text-[#31747d] font-semibold cursor-pointer flex items-center gap-1 hover:underline"
              >
                <span>{isExpanded ? 'Show less' : 'View full details'}</span>
                <ChevronDown
                  size={12}
                  className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          );
        })
      )}
    </div>
  );
};

export default CrmMobileCardList;
