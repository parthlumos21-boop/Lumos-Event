import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Eye, Search, X } from 'lucide-react';
import { CrmMobileCardList } from './CrmMobileCardList';
import { CrmPaginationFooter } from './CrmPaginationFooter';

export const CrmDataTable = ({
  items = [],
  loading = false,
  loadingMessage = 'Loading records...',
  emptyMessage = 'No records found matching your criteria.',
  columns = [],
  searchFields = [],
  mapCard,
  pagination = { page: 1, totalPages: 1, total: 0, limit: 15 },
  onPageChange,
  onViewItem,
  actionTitle = 'View Details'
}) => {
  const [columnFilters, setColumnFilters] = useState({});
  const [sortConfig, setSortConfig] = useState({ key: null, dir: 'asc' });

  const hasActiveFilters = useMemo(
    () => Object.values(columnFilters).some((v) => String(v || '').trim() !== ''),
    [columnFilters]
  );

  const processedItems = useMemo(() => {
    let list = items;
    if (hasActiveFilters) {
      list = list.filter((row) =>
        columns.every((col) => {
          if (col.filterable === false) return true;
          const needle = String(columnFilters[col.key] || '').trim().toLowerCase();
          if (!needle) return true;
          const raw = col.getValue ? col.getValue(row) : row?.[col.key];
          return String(raw ?? '').toLowerCase().includes(needle);
        })
      );
    }

    if (sortConfig.key) {
      const col = columns.find((c) => c.key === sortConfig.key);
      list = [...list].sort((a, b) => {
        const va = col?.getSortValue ? col.getSortValue(a) : col?.getValue ? col.getValue(a) : a?.[sortConfig.key];
        const vb = col?.getSortValue ? col.getSortValue(b) : col?.getValue ? col.getValue(b) : b?.[sortConfig.key];
        if (va == null && vb == null) return 0;
        if (va == null) return 1;
        if (vb == null) return -1;
        const cmp =
          typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), undefined, { numeric: true, sensitivity: 'base' });
        return sortConfig.dir === 'asc' ? cmp : -cmp;
      });
    }

    return list;
  }, [items, columns, columnFilters, hasActiveFilters, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      dir: prev.key === key && prev.dir === 'asc' ? 'desc' : 'asc'
    }));
  };

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400">
        {loadingMessage}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400 italic">
        {emptyMessage}
      </div>
    );
  }

  const pageSize = pagination.limit || 15;
  const currentPage = pagination.page || 1;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
      {/* Mobile & Tablet Card View */}
      <CrmMobileCardList
        items={items}
        searchFields={searchFields}
        mapCard={mapCard}
        onViewItem={onViewItem}
        emptyMessage={emptyMessage}
      />

      {/* Desktop Table View matching Appointments Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/70 border-b border-gray-200 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              <th className="w-12 px-2 py-3 text-center font-mono">No.</th>
              {columns.map((col) => (
                <th key={col.key} className={`px-3.5 py-3 ${col.thClassName || ''}`}>
                  <div
                    onClick={() => col.sortable !== false && handleSort(col.key)}
                    className={`inline-flex items-center gap-1 ${
                      col.sortable !== false ? 'cursor-pointer hover:text-gray-800' : ''
                    }`}
                  >
                    <span>{col.label}</span>
                    {col.sortable !== false && (
                      <ArrowUpDown
                        size={11}
                        className={sortConfig.key === col.key ? 'text-[#31747d]' : 'text-gray-400'}
                      />
                    )}
                  </div>
                </th>
              ))}
              <th className="w-20 px-3.5 py-3 text-right">Actions</th>
            </tr>

            {/* Column-wise Search Row */}
            <tr className="bg-gray-50/50 border-b border-gray-200/80">
              <th className="px-2 py-1.5 text-center" />
              {columns.map((col) => (
                <th key={`search-${col.key}`} className="px-2.5 py-1.5 font-normal">
                  {col.filterable !== false ? (
                    <div className="relative">
                      <Search
                        size={11}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                      />
                      <input
                        type="text"
                        value={columnFilters[col.key] || ''}
                        onChange={(e) =>
                          setColumnFilters((prev) => ({ ...prev, [col.key]: e.target.value }))
                        }
                        placeholder={`Search ${col.label}...`}
                        className="w-full pl-6.5 pr-6 py-1 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#31747d] focus:ring-1 focus:ring-[#31747d]/20 transition-all font-normal"
                      />
                      {columnFilters[col.key] && (
                        <button
                          type="button"
                          onClick={() =>
                            setColumnFilters((prev) => ({ ...prev, [col.key]: '' }))
                          }
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                          title="Clear column filter"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  ) : null}
                </th>
              ))}
              <th className="w-20 px-3.5 py-1.5 text-right font-normal">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => setColumnFilters({})}
                    className="text-[10px] text-rose-600 hover:underline font-semibold cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 text-xs">
            {processedItems.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2} className="px-6 py-12 text-center text-gray-500">
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-sm font-semibold text-gray-600">
                      No matching records on this page.
                    </p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={() => setColumnFilters({})}
                        className="text-xs text-[#31747d] hover:underline font-medium cursor-pointer"
                      >
                        Reset column filters
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              processedItems.map((row, idx) => {
                const serialNo = (currentPage - 1) * pageSize + idx + 1;
                return (
                  <tr
                    key={row._id}
                    onClick={() => onViewItem(row._id)}
                    className="hover:bg-gray-50/70 transition-colors group cursor-pointer"
                  >
                    <td className="w-12 px-2 py-3 text-center font-mono font-medium text-gray-400 text-xs">
                      {serialNo}
                    </td>
                    {columns.map((col) => (
                      <td key={`${row._id}-${col.key}`} className={`px-3.5 py-3 text-gray-700 ${col.tdClassName || ''}`}>
                        {col.render ? col.render(row) : row?.[col.key] || '-'}
                      </td>
                    ))}
                    <td
                      className="w-20 px-3.5 py-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onViewItem(row._id)}
                        className="p-1.5 text-gray-400 hover:text-[#31747d] hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                        title={actionTitle}
                      >
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-3 border-t border-gray-100 bg-gray-50/50">
        <CrmPaginationFooter pagination={pagination} onPageChange={onPageChange} borderless />
      </div>
    </div>
  );
};

export default CrmDataTable;
