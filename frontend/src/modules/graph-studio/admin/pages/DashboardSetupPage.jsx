import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, Eye, GripVertical, Plus, RotateCcw, Save, Search, Trash2 } from 'lucide-react';
import graphDashboardApi from '../../services/graphDashboardApi';
import graphApi from '../../../graphs/services/graphApi';
import GraphRenderer from '../../../graphs/components/GraphRenderer';
import reportApi from '../../../reports/services/reportApi';

export const DashboardSetupPage = () => {
  const navigate = useNavigate();
  const [audienceUserId, setAudienceUserId] = useState('ALL');
  const [users, setUsers] = useState([]);
  const [available, setAvailable] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [savedSnapshot, setSavedSnapshot] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [dataMap, setDataMap] = useState({});
  const [mobileTab, setMobileTab] = useState('canvas'); // components | canvas | properties

  const [search, setSearch] = useState('');
  const [dataSource, setDataSource] = useState('');
  const [chartType, setChartType] = useState('');
  const [dragIdx, setDragIdx] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    reportApi.getOwners().then(setUsers).catch(() => setUsers([]));
  }, []);

  useEffect(() => {
    graphDashboardApi
      .getAvailable({ search: search || undefined, dataSource: dataSource || undefined, chartType: chartType || undefined })
      .then(setAvailable);
  }, [search, dataSource, chartType]);

  useEffect(() => {
    graphDashboardApi.getAdminLayout(audienceUserId).then(async (items) => {
      setAssigned(items);
      setSavedSnapshot(items);
      setSelectedId(items[0]?.graphId || null);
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
      setDataMap((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
    });
  }, [audienceUserId]);

  const addGraph = async (g) => {
    if (assigned.some((a) => a.graphId === g.id)) return;
    const item = { graphId: g.id, title: g.title, dataSource: g.dataSource, chartType: g.chartType, cardSize: 'medium', sortOrder: assigned.length };
    setAssigned((prev) => [...prev, item]);
    setSelectedId(g.id);
    setMobileTab('canvas');
    if (!dataMap[g.id]) {
      try {
        const res = await graphApi.getData(g.id);
        setDataMap((prev) => ({ ...prev, [g.id]: res?.data || null }));
      } catch {
        // ignore
      }
    }
  };

  const removeGraph = (graphId) => {
    setAssigned((prev) => prev.filter((a) => a.graphId !== graphId));
    if (selectedId === graphId) setSelectedId(null);
  };

  const setCardSize = (graphId, cardSize) => {
    setAssigned((prev) => prev.map((a) => (a.graphId === graphId ? { ...a, cardSize } : a)));
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= assigned.length) return;
    setAssigned((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleDrop = (targetIdx) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    setAssigned((prev) => {
      const next = [...prev];
      const [moved] = next.splice(dragIdx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
    setDragIdx(null);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setMessage('');
      const payload = assigned.map((a, idx) => ({ graphId: a.graphId, cardSize: a.cardSize, sortOrder: idx }));
      const saved = await graphDashboardApi.saveAdminLayout(audienceUserId, payload);
      setAssigned(saved);
      setSavedSnapshot(saved);
      setMessage('Dashboard layout saved & published.');
    } finally {
      setSaving(false);
    }
  };

  const selectedItem = assigned.find((a) => a.graphId === selectedId) || null;
  const selectedIdx = assigned.findIndex((a) => a.graphId === selectedId);

  return (
    <div className="space-y-4">
      {/* Builder Header */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold text-[#31747d] uppercase tracking-wider">Graph Studio / Dashboard Setup</p>
          <h1 className="text-[16px] font-bold text-gray-900">Dashboard Builder</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={audienceUserId}
            onChange={(e) => setAudienceUserId(e.target.value)}
            className="h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] bg-white"
          >
            <option value="ALL">All Employees (Default)</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.label}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => navigate('/admin/graph-studio/dashboard')}
            className="h-8 px-3 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Eye size={13} />
            <span>View Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => setAssigned(savedSnapshot)}
            className="h-8 px-3 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="h-8 px-3.5 rounded-lg bg-[#31747d] text-white hover:bg-[#275e65] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
          >
            <Save size={13} />
            <span>{saving ? 'Saving...' : 'Save & Publish'}</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {message}
        </div>
      )}

      {/* Mobile / Tablet 3-Tab Switcher */}
      <div className="flex xl:hidden rounded-xl border border-gray-200 bg-white p-1 gap-1 text-[12px]">
        {[
          { key: 'components', label: `Components (${available.length})` },
          { key: 'canvas', label: `Canvas (${assigned.length})` },
          { key: 'properties', label: 'Properties' }
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setMobileTab(t.key)}
            className={`flex-1 py-1.5 rounded-lg font-semibold cursor-pointer ${
              mobileTab === t.key ? 'bg-[#31747d] text-white' : 'text-gray-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 3-Panel Builder */}
      <div className="grid grid-cols-1 xl:grid-cols-[270px_1fr_270px] gap-4 items-start">
        {/* Left: Components */}
        <section className={`bg-white border border-gray-200 rounded-2xl p-3.5 space-y-2.5 ${mobileTab === 'components' ? 'block' : 'hidden xl:block'}`}>
          <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#31747d]">Components</h2>
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-2.5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search graphs..."
              className="w-full h-8 pl-8 pr-2.5 border border-gray-200 rounded-lg text-[12px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <select value={dataSource} onChange={(e) => setDataSource(e.target.value)} className="h-7 px-1.5 border border-gray-200 rounded text-[11px] bg-white">
              <option value="">All Sources</option>
              <option value="leads">Leads</option>
              <option value="deals">Deals</option>
              <option value="quotations">Quotations</option>
            </select>
            <select value={chartType} onChange={(e) => setChartType(e.target.value)} className="h-7 px-1.5 border border-gray-200 rounded text-[11px] bg-white">
              <option value="">All Types</option>
              <option value="bar">Bar</option>
              <option value="line">Line</option>
              <option value="pie">Pie</option>
              <option value="donut">Donut</option>
              <option value="kpi">KPI</option>
            </select>
          </div>
          <div className="max-h-[520px] overflow-y-auto space-y-1.5">
            {available.map((g) => {
              const isAdded = assigned.some((a) => a.graphId === g.id);
              return (
                <div key={g.id} className="p-2 rounded-xl border border-gray-200 flex items-center justify-between gap-2 text-[11px]">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{g.title}</p>
                    <p className="text-[10px] text-gray-500 capitalize">{g.dataSource} • {g.chartType}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isAdded}
                    onClick={() => addGraph(g)}
                    className="h-6 px-2 rounded bg-[#E9F0F0] text-[#31747d] hover:bg-[#31747d] hover:text-white text-[10px] font-semibold disabled:opacity-40 inline-flex items-center gap-0.5 cursor-pointer shrink-0"
                  >
                    <Plus size={11} />
                    <span>{isAdded ? 'Added' : 'Add'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Center: Dashboard Canvas */}
        <section className={`min-w-0 overflow-hidden bg-white border border-gray-200 rounded-2xl p-4 space-y-3 min-h-[420px] ${mobileTab === 'canvas' ? 'block' : 'hidden xl:block'}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#31747d]">Dashboard Canvas ({assigned.length})</h2>
            <span className="text-[11px] text-gray-400">Drag cards to reorder • Click to edit properties</span>
          </div>

          {assigned.length === 0 ? (
            <div className="p-12 text-center text-xs text-gray-400 border border-dashed border-gray-200 rounded-xl">
              Add graphs from Components to build your dashboard layout.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {assigned.map((a, idx) => {
                const isSelected = a.graphId === selectedId;
                return (
                  <div
                    key={a.graphId}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(idx)}
                    onClick={() => setSelectedId(a.graphId)}
                    className={`min-w-0 overflow-hidden rounded-xl border p-3 space-y-2 cursor-pointer transition-colors ${
                      a.cardSize === 'large' ? 'md:col-span-2' : ''
                    } ${isSelected ? 'border-[#31747d] ring-1 ring-[#31747d]/30 bg-[#F8FAFC]' : 'border-gray-200 bg-white'}`}
                  >
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-gray-100">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <GripVertical size={13} className="text-gray-400 cursor-grab shrink-0" />
                        <span className="text-[12px] font-bold text-gray-900 truncate">{a.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeGraph(a.graphId);
                        }}
                        className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <GraphRenderer result={dataMap[a.graphId]} height={190} />
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right: Properties */}
        <section className={`bg-white border border-gray-200 rounded-2xl p-3.5 space-y-3 ${mobileTab === 'properties' ? 'block' : 'hidden xl:block'}`}>
          <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#31747d]">Properties</h2>
          {!selectedItem ? (
            <p className="text-[11px] text-gray-400 py-6 text-center">Select a graph on the canvas to configure its properties.</p>
          ) : (
            <div className="space-y-3 text-[12px]">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Selected Graph</p>
                <p className="font-bold text-gray-900">{selectedItem.title}</p>
                <p className="text-[11px] text-gray-500 capitalize">{selectedItem.dataSource} • {selectedItem.chartType}</p>
              </div>

              <div className="pt-2 border-t border-gray-100 space-y-1.5">
                <p className="text-[11px] font-semibold text-gray-600">Card Size</p>
                {['small', 'medium', 'large'].map((sz) => (
                  <label key={sz} className="flex items-center gap-2 capitalize cursor-pointer">
                    <input
                      type="radio"
                      checked={selectedItem.cardSize === sz}
                      onChange={() => setCardSize(selectedItem.graphId, sz)}
                    />
                    <span>{sz} {sz === 'large' ? '(2 cols)' : '(1 col)'}</span>
                  </label>
                ))}
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveItem(selectedIdx, -1)}
                  className="flex-1 h-7 rounded border border-gray-200 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer hover:bg-gray-50"
                >
                  <ArrowUp size={12} />
                  <span>Move Up</span>
                </button>
                <button
                  type="button"
                  onClick={() => moveItem(selectedIdx, 1)}
                  className="flex-1 h-7 rounded border border-gray-200 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer hover:bg-gray-50"
                >
                  <ArrowDown size={12} />
                  <span>Move Down</span>
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default DashboardSetupPage;
