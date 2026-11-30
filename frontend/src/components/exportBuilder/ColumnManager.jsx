import React from 'react';
import { Columns } from 'lucide-react';
import AvailableColumnsPanel from './AvailableColumnsPanel';
import SelectedColumnsPanel from './SelectedColumnsPanel';

export const ColumnManager = ({
  fields,
  selectedKeys,
  selectedColumns,
  onToggleColumn,
  onSelectMultiple,
  onUnselectMultiple,
  onRemoveColumn,
  onClearAll,
  onReorderColumns
}) => {
  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
      <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-3.5">
        <div className="w-7 h-7 rounded-lg bg-[#31747d]/10 text-[#31747d] flex items-center justify-center shrink-0">
          <Columns size={14} />
        </div>
        <h2 className="text-sm font-bold text-gray-900">
          Step 2 — Customize Report Columns
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <AvailableColumnsPanel
          fields={fields}
          selectedKeys={selectedKeys}
          onToggleColumn={onToggleColumn}
          onSelectMultiple={onSelectMultiple}
          onUnselectMultiple={onUnselectMultiple}
        />

        <SelectedColumnsPanel
          selectedColumns={selectedColumns}
          onRemoveColumn={onRemoveColumn}
          onClearAll={onClearAll}
          onReorderColumns={onReorderColumns}
        />
      </div>
    </section>
  );
};

export default ColumnManager;
