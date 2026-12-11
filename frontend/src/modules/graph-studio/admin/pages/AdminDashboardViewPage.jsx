import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Settings, TrendingUp } from 'lucide-react';
import graphDashboardApi from '../../services/graphDashboardApi';
import graphApi from '../../../graphs/services/graphApi';
import DashboardGrid from '../../shared/DashboardGrid';

export const AdminDashboardViewPage = () => {
  const navigate = useNavigate();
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
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center">
            <TrendingUp size={16} />
          </span>
          <div>
            <h1 className="text-[15px] font-bold text-gray-900">Sales Analytics Dashboard</h1>
            <p className="text-[11px] text-gray-500">Published CRM graphs &amp; visualizations</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={load}
            title="Refresh"
            className="h-8 px-3 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/graph-studio/dashboard-setup')}
            className="h-8 px-3 rounded-lg bg-[#31747d] text-white hover:bg-[#275e65] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Settings size={13} />
            <span>Dashboard Setup</span>
          </button>
        </div>
      </div>

      <DashboardGrid items={layout} dataMap={dataMap} loading={loading} />
    </div>
  );
};

export default AdminDashboardViewPage;
