import React from 'react';
import { formatRemarkTimestamp } from '../utils/remarkFormatting';

export const SystemHistory = ({ items = [] }) => {
  if (items.length === 0) {
    return (
      <p className="text-xs text-gray-400 italic py-6 text-center">
        No system history recorded yet.
      </p>
    );
  }

  return (
    <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
      {items.map((act) => (
        <div
          key={act._id || act.id}
          className="p-3 rounded-xl border border-gray-100 bg-gray-50/70 space-y-1"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-gray-200/80 text-gray-700 text-[10px] font-bold uppercase">
                System
              </span>
              <span className="text-xs font-bold text-gray-900">{act.title}</span>
            </div>
            <span className="text-[10.5px] text-gray-400 font-mono">
              {formatRemarkTimestamp(act.createdAt)}
            </span>
          </div>
          {act.notes && (
            <p className="text-xs text-gray-600 whitespace-pre-line">{act.notes}</p>
          )}
          <p className="text-[10.5px] text-gray-400">
            By: <strong className="text-gray-600">{act.createdByName || 'System'}</strong>
          </p>
        </div>
      ))}
    </div>
  );
};

export default SystemHistory;
