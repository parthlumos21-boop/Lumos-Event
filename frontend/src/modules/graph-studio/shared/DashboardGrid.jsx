import React from 'react';
import GraphRenderer from '../../graphs/components/GraphRenderer';

export const DashboardGrid = ({ items = [], dataMap = {}, loading = false }) => {
  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400">
        Loading dashboard...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400">
        No graphs have been assigned to this dashboard yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((it) => (
        <div
          key={it.graphId}
          className={`bg-white border border-gray-200 rounded-2xl shadow-xs p-4 space-y-2 ${
            it.cardSize === 'large' ? 'md:col-span-2' : ''
          }`}
        >
          <div className="pb-2 border-b border-gray-100">
            <h2 className="text-[13px] font-bold text-gray-900 truncate">{it.title}</h2>
            <p className="text-[10px] text-gray-500 capitalize">
              {it.dataSource} • {it.chartType}
            </p>
          </div>
          <GraphRenderer result={dataMap[it.graphId]} height={250} />
        </div>
      ))}
    </div>
  );
};

export default DashboardGrid;
