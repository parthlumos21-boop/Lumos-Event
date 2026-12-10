import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  BarChart2,
  BarChart3,
  BarChartHorizontal,
  Eye,
  Hash,
  Layers,
  LineChart,
  PieChart,
  Plus,
  Save,
  ScatterChart,
  Trash2
} from 'lucide-react';
import CRMHeader from '../../crm/shared/components/CRMHeader';
import graphApi from '../services/graphApi';
import GraphRenderer from '../components/GraphRenderer';
import SearchableSelect from '../components/SearchableSelect';

const CHART_TYPES = [
  { value: 'bar', label: 'Bar', icon: BarChart2 },
  { value: 'horizontal-bar', label: 'Horiz Bar', icon: BarChartHorizontal },
  { value: 'line', label: 'Line', icon: LineChart },
  { value: 'area', label: 'Area', icon: Activity },
  { value: 'pie', label: 'Pie', icon: PieChart },
  { value: 'donut', label: 'Donut', icon: PieChart },
  { value: 'stacked-bar', label: 'Stacked', icon: Layers },
  { value: 'grouped-bar', label: 'Grouped', icon: BarChart3 },
  { value: 'scatter', label: 'Scatter', icon: ScatterChart },
  { value: 'kpi', label: 'KPI Card', icon: Hash }
];

const AGGREGATIONS = [
  { value: 'count', label: 'COUNT' },
  { value: 'count_distinct', label: 'COUNT DISTINCT' },
  { value: 'sum', label: 'SUM' },
  { value: 'avg', label: 'AVG' },
  { value: 'min', label: 'MIN' },
  { value: 'max', label: 'MAX' }
];

export const GraphBuilderPage = ({ isAdmin = false }) => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const base = isAdmin ? '/admin/graphs' : '/user/graphs';

  const [dataSources, setDataSources] = useState([]);
  const [title, setTitle] = useState('');
  const [dataSource, setDataSource] = useState('leads');
  const [chartType, setChartType] = useState('bar');
  const [xField, setXField] = useState('status');
  const [yField, setYField] = useState('');
  const [groupByField, setGroupByField] = useState('');
  const [aggregation, setAggregation] = useState('count');
  const [showLegend, setShowLegend] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [numberFormat, setNumberFormat] = useState('number');
  const [filters, setFilters] = useState([]);
  const [visibilityType, setVisibilityType] = useState('private');

  const [previewResult, setPreviewResult] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    graphApi.getDataSources().then(setDataSources);
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    graphApi.getById(id).then((g) => {
      if (!g) return;
      setTitle(g.title || '');
      setDataSource(g.dataSource || 'leads');
      setChartType(g.chartType || 'bar');
      setXField(g.config?.xField || 'status');
      setYField(g.config?.yField || '');
      setGroupByField(g.config?.groupByField || '');
      setAggregation(g.config?.aggregation || 'count');
      setShowLegend(g.config?.showLegend !== false);
      setShowLabels(Boolean(g.config?.showLabels));
      setShowGrid(g.config?.showGrid !== false);
      setNumberFormat(g.config?.numberFormat || 'number');
      setFilters(g.filters || []);
      setVisibilityType(g.visibilityType || 'private');
    });
  }, [id, isEdit]);

  const currentFields = useMemo(
    () => dataSources.find((d) => d.key === dataSource)?.fields || [],
    [dataSources, dataSource]
  );
  const numericFields = useMemo(
    () => currentFields.filter((f) => ['currency', 'number', 'percent'].includes(f.dataType)),
    [currentFields]
  );

  const dataSourceOptions = useMemo(
    () => dataSources.map((d) => ({ value: d.key, label: d.label })),
    [dataSources]
  );
  const fieldOptions = useMemo(
    () => currentFields.map((f) => ({ value: f.key, label: f.label })),
    [currentFields]
  );
  const yFieldOptions = useMemo(
    () => [{ value: '', label: 'Record Count' }, ...numericFields.map((f) => ({ value: f.key, label: f.label }))],
    [numericFields]
  );
  const groupOptions = useMemo(
    () => [{ value: '', label: 'None' }, ...fieldOptions],
    [fieldOptions]
  );

  const buildConfig = () => ({
    xField,
    yField: yField || null,
    groupByField: groupByField || null,
    aggregation,
    sortBy: 'value_desc',
    topN: null,
    showLegend,
    showLabels,
    showGrid,
    color: '#31747d',
    numberFormat
  });

  const handlePreview = async () => {
    try {
      setPreviewLoading(true);
      setError('');
      const res = await graphApi.preview({
        dataSource,
        chartType,
        config: buildConfig(),
        filters
      });
      setPreviewResult(res || null);
    } catch (e) {
      setError(e?.response?.data?.message || 'Preview failed.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Graph title is required.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      const payload = {
        title: title.trim(),
        description: null,
        dataSource,
        chartType,
        config: buildConfig(),
        filters,
        visibilityType: isAdmin ? visibilityType : 'private'
      };
      if (isEdit) await graphApi.update(id, payload);
      else await graphApi.create(payload);
      navigate(base);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save graph.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <CRMHeader
        title={isEdit ? 'Edit Graph' : 'Add Graph'}
        subtitle="Configure chart type, data source, axes, filters, and visibility."
        onBack={() => navigate(base)}
      />

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-4 items-start">
        {/* Left: Graph Properties Card */}
        <form
          onSubmit={handleSave}
          className="bg-white border border-gray-200 rounded-2xl shadow-xs overflow-hidden"
        >
          <div className="px-4 py-2.5 bg-[#31747d] text-white flex items-center justify-between">
            <h2 className="text-[13px] font-semibold">Graph Properties</h2>
          </div>

          <div className="p-4 space-y-4 text-[12px]">
            {/* Display As Grid */}
            <div>
              <p className="text-[11px] font-semibold text-gray-600 mb-1.5">Display As</p>
              <div className="grid grid-cols-5 gap-1.5">
                {CHART_TYPES.map((t) => {
                  const Icon = t.icon;
                  const active = chartType === t.value;
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setChartType(t.value)}
                      className={`p-1.5 rounded-lg border flex flex-col items-center justify-center gap-1 text-center cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#31747d] border-[#31747d] text-white font-semibold'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-[#E9F0F0]/60'
                      }`}
                    >
                      <Icon size={14} />
                      <span className="text-[9px] leading-tight truncate w-full">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Graph Attributes */}
            <div className="pt-2 border-t border-gray-100 space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">Graph Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Deals by Status"
                  className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[12px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">Data Source</label>
                <SearchableSelect
                  value={dataSource}
                  onChange={(v) => {
                    setDataSource(v);
                    setXField('status');
                    setYField('');
                  }}
                  options={dataSourceOptions}
                  searchPlaceholder="Search data source..."
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">X-Axis</label>
                  <SearchableSelect
                    value={xField}
                    onChange={setXField}
                    options={fieldOptions}
                    searchPlaceholder="Search X-Axis..."
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Y-Axis</label>
                  <SearchableSelect
                    value={yField}
                    onChange={setYField}
                    options={yFieldOptions}
                    searchPlaceholder="Search Y-Axis..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Aggregation</label>
                  <SearchableSelect
                    value={aggregation}
                    onChange={setAggregation}
                    options={AGGREGATIONS}
                    searchPlaceholder="Search aggregation..."
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Group By</label>
                  <SearchableSelect
                    value={groupByField}
                    onChange={setGroupByField}
                    options={groupOptions}
                    searchPlaceholder="Search group..."
                  />
                </div>
              </div>

              {isAdmin && (
                <div>
                  <label className="block text-[11px] font-semibold text-gray-600 mb-1">Visibility</label>
                  <SearchableSelect
                    value={visibilityType}
                    onChange={setVisibilityType}
                    options={[
                      { value: 'private', label: 'Private' },
                      { value: 'all_employees', label: 'All Employees' },
                      { value: 'admin_only', label: 'Admin Only' }
                    ]}
                    searchPlaceholder="Search visibility..."
                  />
                </div>
              )}
            </div>

            {/* Filters */}
            <div className="pt-2 border-t border-gray-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-gray-600">Filters</span>
                <button
                  type="button"
                  onClick={() =>
                    setFilters((p) => [...p, { field: currentFields[0]?.key || 'status', operator: 'equals', value: '' }])
                  }
                  className="text-[11px] font-semibold text-[#31747d] hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <Plus size={12} />
                  <span>Add</span>
                </button>
              </div>
              {filters.map((f, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_90px_1fr_24px] gap-1.5 items-center">
                  <select
                    value={f.field}
                    onChange={(e) =>
                      setFilters((p) => p.map((x, i) => (i === idx ? { ...x, field: e.target.value } : x)))
                    }
                    className="h-7 px-1.5 border border-gray-200 rounded text-[11px] bg-white"
                  >
                    {currentFields.map((cf) => (
                      <option key={cf.key} value={cf.key}>{cf.label}</option>
                    ))}
                  </select>
                  <select
                    value={f.operator}
                    onChange={(e) =>
                      setFilters((p) => p.map((x, i) => (i === idx ? { ...x, operator: e.target.value } : x)))
                    }
                    className="h-7 px-1 border border-gray-200 rounded text-[11px] bg-white"
                  >
                    <option value="equals">=</option>
                    <option value="not_equals">!=</option>
                    <option value="contains">Contains</option>
                    <option value="greater_than">&gt;</option>
                    <option value="less_than">&lt;</option>
                  </select>
                  <input
                    type="text"
                    value={f.value || ''}
                    onChange={(e) =>
                      setFilters((p) => p.map((x, i) => (i === idx ? { ...x, value: e.target.value } : x)))
                    }
                    placeholder="Value"
                    className="h-7 px-2 border border-gray-200 rounded text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={() => setFilters((p) => p.filter((_, i) => i !== idx))}
                    className="p-1 text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            {/* Toggles */}
            <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center gap-3 text-[11px]">
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={showLegend} onChange={(e) => setShowLegend(e.target.checked)} />
                <span>Legend</span>
              </label>
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={showLabels} onChange={(e) => setShowLabels(e.target.checked)} />
                <span>Values</span>
              </label>
              <label className="inline-flex items-center gap-1 cursor-pointer">
                <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
                <span>Grid</span>
              </label>
              <select
                value={numberFormat}
                onChange={(e) => setNumberFormat(e.target.value)}
                className="h-7 px-2 border border-gray-200 rounded bg-white text-[11px]"
              >
                <option value="number">Number</option>
                <option value="currency">INR (₹)</option>
              </select>
            </div>
          </div>

          <div className="p-3 border-t border-gray-200 bg-gray-50 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handlePreview}
              className="h-8 px-3 rounded-lg border border-[#31747d] text-[#31747d] hover:bg-[#E9F0F0] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Eye size={13} />
              <span>{previewLoading ? 'Loading...' : 'Preview'}</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-8 px-3.5 rounded-lg bg-[#31747d] text-white hover:bg-[#275e65] text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Save size={13} />
              <span>{saving ? 'Saving...' : 'Save'}</span>
            </button>
          </div>
        </form>

        {/* Right: Live Preview */}
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs min-h-[340px] flex flex-col justify-center">
          <h3 className="text-[13px] font-bold text-gray-800 mb-2">{title || 'Graph Preview'}</h3>
          {previewResult ? (
            <GraphRenderer result={previewResult} height={320} />
          ) : (
            <div className="py-16 text-center text-xs text-gray-400">
              Click <strong>Preview</strong> to render the live graph from PostgreSQL.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GraphBuilderPage;
