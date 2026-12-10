import React, { useEffect, useRef } from 'react';
import {
  BarChart2,
  BarChart3,
  BarChartHorizontal,
  Filter,
  Layers,
  LineChart,
  PieChart,
  ScatterChart,
  Trash2,
  X
} from 'lucide-react';

const CHART_TYPES = [
  { value: 'bar', label: 'Bar', icon: BarChartHorizontal },
  { value: 'column', label: 'Column', icon: BarChart2 },
  { value: 'stacked-bar', label: 'Stacked Bar', icon: Layers },
  { value: 'pie', label: 'Pie', icon: PieChart },
  { value: 'line', label: 'Line', icon: LineChart },
  { value: 'donut', label: 'Donut', icon: PieChart },
  { value: 'funnel', label: 'Funnel', icon: Filter },
  { value: 'scatter', label: 'Scatter Plot', icon: ScatterChart }
];

const AGGREGATIONS = [
  { value: 'count', label: 'Record Count' },
  { value: 'sum', label: 'Sum' },
  { value: 'avg', label: 'Average' },
  { value: 'min', label: 'Minimum' },
  { value: 'max', label: 'Maximum' }
];

export const ChartPropertiesDrawer = ({
  open,
  onClose,
  config,
  onChange,
  columns = [],
  moduleType = 'accounts',
  onApplyPreview,
  onRemoveChart
}) => {
  const popupRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    const onClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        onClose?.();
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [open, onClose]);

  if (!open) return null;

  const numericCols = columns.filter((c) => ['currency', 'number', 'percent'].includes(c.dataType));
  const yCol = columns.find((c) => c.key === config.yField);
  const isYNumeric = yCol && ['currency', 'number', 'percent'].includes(yCol.dataType);

  const update = (patch) => onChange({ ...config, ...patch });

  return (
    <div
      ref={popupRef}
      onClick={(e) => e.stopPropagation()}
      className="fixed inset-x-0 bottom-0 md:inset-x-auto md:bottom-auto md:absolute md:right-0 md:top-10 z-40 w-full md:w-[360px] bg-white border border-gray-200 rounded-t-2xl md:rounded-xl shadow-xl overflow-hidden"
    >
      <div className="px-3.5 py-2.5 bg-[#31747d] text-white flex items-center justify-between">
        <h3 className="text-[12px] font-semibold">Chart Properties</h3>
        <button type="button" onClick={onClose} className="p-0.5 rounded hover:bg-white/15 cursor-pointer">
          <X size={15} />
        </button>
      </div>

      <div className="max-h-[70vh] overflow-y-auto p-3.5 space-y-3 text-[12px]">
        {/* Display As 4x2 Grid */}
        <div>
          <p className="text-[11px] font-semibold text-gray-600 mb-1.5">Display As</p>
          <div className="grid grid-cols-4 gap-1.5">
            {CHART_TYPES.map((t) => {
              const Icon = t.icon;
              const active = (config.chartType || 'column') === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => update({ chartType: t.value })}
                  className={`p-2 rounded-lg border flex flex-col items-center justify-center gap-1 text-center transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#31747d] border-[#31747d] text-white font-semibold'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-[#E9F0F0]/60'
                  }`}
                >
                  <Icon size={16} />
                  <span className="text-[10px] leading-tight">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chart Attributes */}
        <div className="pt-2 border-t border-gray-100 space-y-2.5">
          <p className="text-[11px] font-semibold text-gray-600">Chart Attributes</p>

          {moduleType === 'all' && (
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Target Section</label>
              <select
                value={config.sectionModule || 'accounts'}
                onChange={(e) => update({ sectionModule: e.target.value })}
                className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-[12px]"
              >
                <option value="accounts">Accounts / Leads</option>
                <option value="deals">Deals</option>
                <option value="quotations">Quotations</option>
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Chart Title</label>
            <input
              type="text"
              value={config.title || ''}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="e.g. Deals by Status"
              className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[12px]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-gray-500 mb-1">X-Axis</label>
            <select
              value={config.xField || ''}
              onChange={(e) => update({ xField: e.target.value })}
              className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-[12px]"
            >
              <option value="">Select field...</option>
              {columns.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Y-Axis</label>
            <select
              value={config.yField || ''}
              onChange={(e) => {
                const nextY = e.target.value;
                const nextNumeric = numericCols.some((c) => c.key === nextY);
                update({
                  yField: nextY || null,
                  aggregation: !nextNumeric && config.aggregation !== 'count' ? 'count' : config.aggregation
                });
              }}
              className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-[12px]"
            >
              <option value="">Record Count</option>
              {numericCols.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-gray-500 mb-1">Aggregation</label>
            <select
              value={config.aggregation || 'count'}
              onChange={(e) => update({ aggregation: e.target.value })}
              className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-[12px]"
            >
              {AGGREGATIONS.map((a) => (
                <option key={a.value} value={a.value} disabled={a.value !== 'count' && !isYNumeric}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          {(config.chartType === 'stacked-bar' || config.chartType === 'stacked-column') && (
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Grouping Field</label>
              <select
                value={config.groupField || ''}
                onChange={(e) => update({ groupField: e.target.value || null })}
                className="w-full h-8 px-2.5 border border-gray-200 rounded-lg bg-white text-[12px]"
              >
                <option value="">None</option>
                {columns.map((c) => (
                  <option key={c.key} value={c.key}>{c.label}</option>
                ))}
              </select>
            </div>
          )}

          <div className="pt-1 space-y-1.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(config.showReferenceLine)} onChange={(e) => update({ showReferenceLine: e.target.checked })} />
              <span>Show Reference Line</span>
            </label>
            {config.showReferenceLine && (
              <input
                type="number"
                value={config.referenceLineValue ?? ''}
                onChange={(e) => update({ referenceLineValue: e.target.value === '' ? null : Number(e.target.value) })}
                placeholder="Reference line value"
                className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[12px]"
              />
            )}
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={Boolean(config.showValues)} onChange={(e) => update({ showValues: e.target.checked })} />
              <span>Show Values</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={config.showLegend !== false} onChange={(e) => update({ showLegend: e.target.checked })} />
              <span>Show Legend</span>
            </label>
          </div>
        </div>
      </div>

      <div className="p-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between gap-2">
        {onRemoveChart ? (
          <button
            type="button"
            onClick={onRemoveChart}
            className="h-8 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Trash2 size={13} />
            <span>Remove Chart</span>
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={() => {
            onApplyPreview?.();
            onClose();
          }}
          className="h-8 px-4 rounded-lg bg-[#31747d] text-white text-[12px] font-semibold hover:bg-[#275e65] cursor-pointer"
        >
          Apply
        </button>
      </div>
    </div>
  );
};

export default ChartPropertiesDrawer;
