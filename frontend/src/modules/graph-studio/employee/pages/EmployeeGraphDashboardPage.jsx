import React, { useEffect, useState } from 'react';
import { RefreshCw, TrendingUp } from 'lucide-react';
import graphDashboardApi from '../../services/graphDashboardApi';
import graphApi from '../../../graphs/services/graphApi';
import DashboardGrid from '../../shared/DashboardGrid';

export const EmployeeGraphDashboardPage = () => {
  const [layout, setLayout] = useState([]);
  const [dataMap, setDataMap] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const items = await graphDashboardApi.getEmployeeLayout();
      setLayout(items);
      const entries = await Promise.all(
        items.map(async (it) => {
          try {
            const res = await graphApi.getData(it.graphId);
            return [it.graphId, res?.data || null];
          } catch {
            return [it.graphId, null];
          }
        })
      );
      setDataMap(Object.fromEntries(entries));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center">
            <TrendingUp size={16} />
          </span>
          <div>
            <h1 className="text-[15px] font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-[11px] text-gray-500">Assigned CRM graphs &amp; visualizations</p>
          </div>
        </div>
        <button
          type="button"
          onClick={load}
          title="Refresh"
          className="h-8 w-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center justify-center cursor-pointer"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      <DashboardGrid items={layout} dataMap={dataMap} loading={loading} />
    </div>
  );
};

export default EmployeeGraphDashboardPage;
