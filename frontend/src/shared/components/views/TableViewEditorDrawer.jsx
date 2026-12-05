import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown, ArrowUp, GripVertical, Search, X } from 'lucide-react';

export const TableViewEditorDrawer = ({
  isOpen,
  onClose,
  columnRegistry = [],
  columnGroups = [],
  templates = [],
  existingViews = [],
  editingView = null,
  onSave
}) => {
  const [viewName, setViewName] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState([]);
  const [widths, setWidths] = useState({});
  const [dragKey, setDragKey] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const byKey = useMemo(() => new Map(columnRegistry.map((c) => [c.key, c])), [columnRegistry]);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSearchQuery('');
    if (editingView) {
      setViewName(editingView.viewName || '');
      setIsDefault(Boolean(editingView.isDefault));
      const cols = [...(editingView.columnConfig?.columns || [])]
        .filter((c) => c.visible && byKey.has(c.key))
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      const keys = cols.map((c) => c.key);
      columnRegistry.forEach((c) => {
        if (c.required && !keys.includes(c.key)) keys.push(c.key);
      });
      setSelectedOrder(keys);
      const wMap = {};
      cols.forEach((c) => {
        if (c.width) wMap[c.key] = String(c.width);
      });
      setWidths(wMap);
    } else {
      setViewName('');
      setIsDefault(false);
      setSelectedOrder(columnRegistry.filter((c) => c.defaultVisible || c.required).map((c) => c.key));
      setWidths({});
    }
  }, [isOpen, editingView, columnRegistry, byKey]);

  const applyTemplate = (tpl) => {
    const valid = (tpl.keys || []).filter((k) => byKey.has(k));
    columnRegistry.forEach((c) => {
      if (c.required && !valid.includes(c.key)) valid.push(c.key);
    });
    setSelectedOrder(valid);
  };

  const toggleColumn = (key) => {
    const def = byKey.get(key);
    if (def?.required) return;
    setSelectedOrder((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectAll = () => {
    setSelectedOrder((prev) => {
      const next = [...prev];
      columnRegistry.forEach((c) => {
        if (!next.includes(c.key)) next.push(c.key);
      });
      return next;
    });
  };

  const clearAll = () => {
    setSelectedOrder(columnRegistry.filter((c) => c.required).map((c) => c.key));
  };

  const moveItem = (index, delta) => {
    setSelectedOrder((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleDropOn = (targetKey) => {
    if (!dragKey || dragKey === targetKey) return;
    setSelectedOrder((prev) => {
      const fromIdx = prev.indexOf(dragKey);
      const toIdx = prev.indexOf(targetKey);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
    setDragKey(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = viewName.trim();
    if (!cleanName) {
      setError('View Name is required.');
      return;
    }
    if (cleanName.length > 100) {
      setError('View Name cannot exceed 100 characters.');
      return;
    }
    const dup = existingViews.some(
      (v) => v.id !== editingView?.id && v.viewName.trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (dup) {
      setError(`A view named "${cleanName}" already exists.`);
      return;
    }
    if (selectedOrder.length === 0) {
      setError('Please select at least one column.');
      return;
    }

    const columnsPayload = selectedOrder.map((key, idx) => {
      const rawW = Number(widths[key]);
      return {
        key,
        visible: true,
        order: idx + 1,
        width: Number.isFinite(rawW) && rawW >= 60 && rawW <= 600 ? Math.round(rawW) : null
      };
    });

    setSaving(true);
    setError('');
    try {
      await onSave?.({
        viewName: cleanName,
        isDefault,
        columnConfig: { columns: columnsPayload }
      });
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save view.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const q = searchQuery.trim().toLowerCase();

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editingView ? 'Edit Custom View' : 'Create Custom View'}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full h-full md:w-[90vw] lg:w-[660px] bg-white flex flex-col shadow-2xl border-l border-gray-200 overflow-hidden"
      >
        {/* Fixed Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between shrink-0 bg-white">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              {editingView ? 'Edit Custom View' : 'Create New View'}
            </h2>
            <p className="text-[11px] text-gray-500">
              Choose visible columns and drag to reorder them.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-5 text-xs">
          {error && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-medium">
              {error}
            </div>
          )}

          {/* View Name */}
          <div>
            <label className="block font-semibold text-gray-700 mb-1">View Name *</label>
            <input
              type="text"
              maxLength={100}
              value={viewName}
              onChange={(e) => setViewName(e.target.value)}
              placeholder="Enter custom view name..."
              className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
            />
          </div>

          {/* Starting Templates */}
          {!editingView && templates.length > 0 && (
            <div>
              <span className="block font-semibold text-gray-700 mb-1.5">
                Start from Template (Optional)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl)}
                    className="px-2.5 py-1 rounded-lg border border-gray-200 bg-gray-50 hover:border-[#31747d] hover:text-[#31747d] text-[11px] font-medium text-gray-700 cursor-pointer"
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Selected Columns & Drag-Drop Ordering */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold uppercase tracking-wider text-[11px] text-[#31747d]">
                Column Order ({selectedOrder.length} selected / {columnRegistry.length} available)
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={selectAll}
                  className="text-[11px] font-semibold text-[#31747d] hover:underline cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="text-[11px] font-semibold text-gray-500 hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl divide-y divide-gray-100 max-h-52 overflow-y-auto bg-gray-50/40">
              {selectedOrder.map((key, idx) => {
                const def = byKey.get(key);
                if (!def) return null;
                return (
                  <div
                    key={key}
                    draggable
                    onDragStart={() => setDragKey(key)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDropOn(key)}
                    className="px-3 py-1.5 flex items-center justify-between gap-2 bg-white hover:bg-gray-50"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <GripVertical size={13} className="text-gray-400 cursor-grab shrink-0" />
                      <span className="text-[11px] font-mono text-gray-400 w-5">{idx + 1}.</span>
                      <span className="font-medium text-gray-800 truncate">{def.label}</span>
                      {def.required && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-semibold">
                          Required
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        min={60}
                        max={600}
                        value={widths[key] || ''}
                        onChange={(e) => setWidths((p) => ({ ...p, [key]: e.target.value }))}
                        placeholder="Width"
                        title="Optional width (px)"
                        className="w-16 h-6 px-1.5 border border-gray-200 rounded text-[11px] text-gray-700 focus:border-[#31747d] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        aria-label={`Move ${def.label} up`}
                        className="p-1 text-gray-400 hover:text-[#31747d] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp size={12} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === selectedOrder.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        aria-label={`Move ${def.label} down`}
                        className="p-1 text-gray-400 hover:text-[#31747d] disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown size={12} />
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Search Columns + Grouped Selection */}
          <div className="space-y-3">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search columns..."
                className="w-full h-9 pl-8 pr-3 border border-gray-200 rounded-lg bg-gray-50 text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none"
              />
            </div>

            {columnGroups.map((group) => {
              const groupCols = group.keys
                .map((k) => byKey.get(k))
                .filter((col) => col && (!q || col.label.toLowerCase().includes(q) || group.label.toLowerCase().includes(q)));

              if (groupCols.length === 0) return null;

              return (
                <div key={group.id} className="space-y-1.5 border-b border-gray-100 pb-3 last:border-b-0">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    {group.label}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {groupCols.map((col) => {
                      const checked = selectedOrder.includes(col.key);
                      return (
                        <label
                          key={`${group.id}:${col.key}`}
                          className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs cursor-pointer ${
                            checked ? 'text-gray-900 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={col.required}
                              onChange={() => toggleColumn(col.key)}
                              className="w-4 h-4 rounded accent-[#31747d] cursor-pointer disabled:opacity-60 shrink-0"
                            />
                            <span className="truncate">{col.label}</span>
                          </span>
                          {col.required && (
                            <span className="text-[10px] text-gray-400 shrink-0">Required</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fixed Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded accent-[#31747d] cursor-pointer"
            />
            <span>Set as My Default View</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-[#31747d] hover:bg-[#275e65] text-xs font-semibold text-white disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save View'}
            </button>
          </div>
        </div>
      </form>
    </div>,
    document.body
  );
};

export default TableViewEditorDrawer;
