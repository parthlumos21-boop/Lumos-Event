import React, { useState } from 'react';
import { GripVertical, X, Trash2 } from 'lucide-react';

export const SelectedColumnsPanel = ({
  selectedColumns = [],
  onRemoveColumn,
  onClearAll,
  onReorderColumns
}) => {
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  const handleDragStart = (e, idx) => {
    setDragIndex(idx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  };

  const handleDragOver = (e, idx) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (overIndex !== idx) setOverIndex(idx);
  };

  const handleDrop = (e, idx) => {
    e.preventDefault();
    if (dragIndex !== null && dragIndex !== idx) {
      onReorderColumns(dragIndex, idx);
    }
    setDragIndex(null);
    setOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  return (
    <div className="border border-gray-200 rounded-xl bg-gray-50/40 flex flex-col h-[340px]">
      {/* Panel Header */}
      <div className="p-3 border-b border-gray-200 bg-white rounded-t-xl flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <h3 className="text-xs sm:text-sm font-bold text-gray-900">Selected Columns</h3>
          <span className="px-2 py-0.5 rounded-full bg-[#31747d]/10 text-[#31747d] text-[10.5px] font-bold">
            {selectedColumns.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClearAll}
          disabled={selectedColumns.length === 0}
          className="text-[11px] font-semibold text-red-500 hover:text-red-600 flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Trash2 size={12} />
          <span>Clear All</span>
        </button>
      </div>

      {/* Scrollable Ordered List */}
      <div className="p-3 overflow-y-auto space-y-1.5 flex-1">
        {selectedColumns.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <p className="text-xs font-medium text-gray-500">
              No columns selected yet.
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Check columns on the left to add them.
            </p>
          </div>
        ) : (
          selectedColumns.map((col, idx) => {
            const isDragging = dragIndex === idx;
            const isOver = overIndex === idx && dragIndex !== idx;
            return (
              <div
                key={col.key}
                draggable
                onDragStart={(e) => handleDragStart(e, idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDrop={(e) => handleDrop(e, idx)}
                onDragEnd={handleDragEnd}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border bg-white text-xs transition-all cursor-grab active:cursor-grabbing ${
                  isDragging
                    ? 'opacity-50 border-[#31747d]'
                    : isOver
                    ? 'border-[#31747d] ring-2 ring-[#31747d]/20'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <GripVertical size={13} className="text-gray-400 shrink-0" />
                  <span className="w-5 h-5 rounded bg-[#31747d]/10 text-[#31747d] font-mono font-bold text-[10px] flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-semibold text-gray-800 truncate">{col.label}</span>
                  <span className="text-[10px] text-gray-400 truncate hidden sm:inline">
                    ({col.group})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveColumn(col.key)}
                  title={`Remove ${col.label}`}
                  className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                >
                  <X size={13} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {selectedColumns.length > 0 && (
        <div className="px-3 py-2 border-t border-gray-200 bg-white rounded-b-xl text-[10.5px] text-gray-400 shrink-0">
          Drag and drop items to reorder columns in Excel & PDF.
        </div>
      )}
    </div>
  );
};

export default SelectedColumnsPanel;
