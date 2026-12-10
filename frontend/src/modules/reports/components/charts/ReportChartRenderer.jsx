import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Funnel,
  FunnelChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const DEFAULT_COLORS = ['#31747d', '#4ea1ac', '#255a61', '#74b9c2', '#1d464c', '#9fd0d6', '#3d8b95', '#b8dce0'];

function formatCompact(val) {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(0)}K`;
  return String(Math.round(val));
}

export const ReportChartRenderer = ({ chartResult }) => {
  if (!chartResult || !chartResult.data?.length) {
    return (
      <div className="p-8 text-center text-xs text-gray-400">
        No chart data available for the selected configuration.
      </div>
    );
  }

  const { config, seriesKeys = [], data } = chartResult;
  const colors = config.colors?.length ? config.colors : DEFAULT_COLORS;
  const chartType = (config.chartType || 'column').toLowerCase();

  const flatData = data.map((d) => ({
    name: d.name,
    value: d.value,
    xNumeric: d.xNumeric ?? 0,
    ...(d.series || {})
  }));

  const isStacked = chartType === 'stacked-bar' || chartType === 'stacked-column';
  const isHorizontal = chartType === 'bar' || chartType === 'stacked-bar';
  const keysToRender = isStacked && seriesKeys.length > 0 ? seriesKeys : ['value'];

  const totalValue = flatData.reduce((acc, d) => acc + (Number(d.value) || 0), 0);
  const funnelData = [...flatData].sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0));

  return (
    <div className={`h-[320px] relative ${chartType === 'funnel' ? 'w-full max-w-[320px] mx-auto' : 'w-full'}`}>
      {chartType === 'donut' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="text-xl font-bold text-gray-800">{formatCompact(totalValue)}</span>
        </div>
      )}
      <ResponsiveContainer width="100%" height="100%">
        {chartType === 'donut' || chartType === 'pie' ? (
          <PieChart>
            <Pie
              data={flatData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={chartType === 'donut' ? 62 : 0}
              outerRadius={108}
              label={
                config.showValues
                  ? ({ value, percent }) => `${formatCompact(value)} (${(percent * 100).toFixed(1)}%)`
                  : false
              }
            >
              {flatData.map((_, idx) => (
                <Cell key={idx} fill={colors[idx % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
            {config.showLegend && <Legend />}
          </PieChart>
        ) : chartType === 'funnel' ? (
          <FunnelChart margin={{ top: 16, right: 16, bottom: 16, left: 16 }}>
            <Tooltip />
            <Funnel dataKey="value" data={funnelData} width={220} isAnimationActive={false}>
              {funnelData.map((_, idx) => (
                <Cell key={idx} fill={colors[idx % colors.length]} />
              ))}
              {config.showValues && <LabelList position="right" fill="#374151" fontSize={10} dataKey="name" />}
            </Funnel>
          </FunnelChart>
        ) : chartType === 'scatter' ? (
          <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            {data.some((d) => d.xNumeric !== null && d.xNumeric !== undefined) ? (
              <XAxis type="number" dataKey="xNumeric" name={config.xField} tick={{ fontSize: 11 }} />
            ) : (
              <XAxis type="category" dataKey="name" name={config.xField} allowDuplicatedCategory={false} tick={{ fontSize: 11 }} />
            )}
            <YAxis type="number" dataKey="value" name={config.yField || 'Count'} padding={{ top: 20, bottom: 10 }} tick={{ fontSize: 11 }} />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            {config.showLegend && <Legend />}
            <Scatter name={config.title || 'Data'} data={flatData} fill={colors[0]} />
          </ScatterChart>
        ) : chartType === 'line' ? (
          <LineChart data={flatData} margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            {config.showLegend && <Legend />}
            {config.showReferenceLine && config.referenceLineValue != null && (
              <ReferenceLine y={config.referenceLineValue} stroke="#DC2626" strokeDasharray="3 3" />
            )}
            {keysToRender.map((k, idx) => (
              <Line
                key={k}
                type="monotone"
                dataKey={k}
                stroke={colors[idx % colors.length]}
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            ))}
          </LineChart>
        ) : (
          <BarChart
            data={flatData}
            layout={isHorizontal ? 'vertical' : 'horizontal'}
            margin={{ top: 10, right: 20, bottom: 10, left: isHorizontal ? 30 : 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
            {isHorizontal ? (
              <>
                <XAxis type="number" padding={{ right: 24 }} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} />
              </>
            ) : (
              <>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis padding={{ top: 20 }} tick={{ fontSize: 11 }} />
              </>
            )}
            <Tooltip />
            {config.showLegend && <Legend />}
            {config.showReferenceLine && config.referenceLineValue != null && (
              <ReferenceLine
                y={isHorizontal ? undefined : config.referenceLineValue}
                x={isHorizontal ? config.referenceLineValue : undefined}
                stroke="#DC2626"
                strokeDasharray="3 3"
              />
            )}
            {keysToRender.map((k, idx) => (
              <Bar
                key={k}
                dataKey={k}
                barSize={28}
                maxBarSize={36}
                stackId={isStacked ? 'stack' : undefined}
                fill={colors[idx % colors.length]}
                radius={isStacked ? 0 : [4, 4, 0, 0]}
              >
                {config.showValues && <LabelList position={isHorizontal ? 'right' : 'top'} fontSize={10} />}
              </Bar>
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

export default ReportChartRenderer;
