import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutGrid, Pencil, Plus, RefreshCw, Search, Trash2, TrendingUp } from 'lucide-react';
import graphApi from '../services/graphApi';
import GraphRenderer from '../components/GraphRenderer';

export const MyGraphsPage = ({ isAdmin = false }) => {
  const navigate = useNavigate();
  const base = isAdmin ? '/admin/graphs' : '/user/graphs';

  const [graphs, setGraphs] = useState([]);
  const [graphDataMap, setGraphDataMap] = useState({});
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const list = await graphApi.list();
      setGraphs(list);
      const entries = await Promise.all(
        list.map(async (g) => {
          try {
            const res = await graphApi.getData(g.id);
            return [g.id, res?.data || null];
          } catch {
            return [g.id, null];
          }
        })
      );
      setGraphDataMap(Object.fromEntries(entries));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const visible = useMemo(
    () =>
      graphs.filter(
        (g) =>
          (!sourceFilter || g.dataSource === sourceFilter) &&
          (!search.trim() || g.title.toLowerCase().includes(search.trim().toLowerCase()))
      ),
    [graphs, sourceFilter, search]
  );

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete graph "${title}"?`)) return;
    await graphApi.remove(id);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center">
            <TrendingUp size={16} />
          </span>
          <div>
            <h1 className="text-[15px] font-bold text-gray-900">My Graphs</h1>
            <p className="text-[11px] text-gray-500">Custom CRM analytics &amp; visualizations</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search graphs..."
              className="h-8 pl-8 pr-3 border border-gray-200 rounded-lg text-[12px]"
            />
          </div>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] bg-white"
          >
            <option value="">All Sources</option>
            <option value="leads">Leads / Accounts</option>
            <option value="deals">Deals</option>
            <option value="quotations">Quotations</option>
          </select>
          <button
            type="button"
            onClick={load}
            title="Refresh"
            className="h-8 w-8 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 flex items-center justify-center cursor-pointer"
          >
            <RefreshCw size={14} />
          </button>
          <button
            type="button"
            onClick={() => navigate(isAdmin ? '/admin/graph-studio/dashboard-setup' : '/user/graph-studio/dashboard')}
            className="h-8 px-3 rounded-lg border border-[#31747d] text-[#31747d] hover:bg-[#E9F0F0] text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LayoutGrid size={14} />
            <span>Dashboard Graph</span>
          </button>
          <button
            type="button"
            onClick={() => navigate(`${base}/create`)}
            className="h-8 px-3 rounded-lg bg-[#31747d] text-white text-[12px] font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Graph</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400">
          Loading graphs...
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400">
          No graphs found. Click &quot;Add Graph&quot; to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {visible.map((g) => (
            <div key={g.id} className="bg-white border border-gray-200 rounded-2xl shadow-xs p-4 space-y-2">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
                <div className="min-w-0">
                  <h2 className="text-[13px] font-bold text-gray-900 truncate">{g.title}</h2>
                  <p className="text-[10px] text-gray-500 capitalize">
                    {g.dataSource} • {g.chartType} • {g.visibilityType.replace('_', ' ')}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    title="Edit"
                    onClick={() => navigate(`${base}/${g.id}/edit`)}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    onClick={() => handleDelete(g.id, g.title)}
                    className="p-1.5 rounded-lg border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <GraphRenderer result={graphDataMap[g.id]} height={250} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyGraphsPage;
