import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

const TEAL_PALETTE = ['#31747d', '#4ea1ac', '#255a61', '#74b9c2', '#1d464c', '#9fd0d6'];

export const GraphRenderer = React.memo(({ result, height = 280 }) => {
  if (!result || !result.data?.length) {
    return (
      <div className="p-8 text-center text-xs text-gray-400">
        No data available for this graph configuration.
      </div>
    );
  }

  const { chartType = 'bar', config = {}, seriesKeys = [], data, kpiTotal = 0 } = result;
  const primaryColor = config.color || '#31747d';
  const flatData = data.map((d) => ({
    name: d.name,
    value: d.value,
    xNumeric: d.xNumeric ?? 0,
    ...(d.series || {})
  }));

  if (chartType === 'kpi') {
    const formatted =
      config.numberFormat === 'currency'
        ? `₹${Number(kpiTotal).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
        : Number(kpiTotal).toLocaleString('en-IN');
    return (
      <div className="py-10 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold text-[#31747d]">{formatted}</span>
        <span className="text-xs text-gray-500 mt-1 uppercase tracking-wider">
          {config.aggregation || 'count'} ({data.length} groups)
        </span>
      </div>
    );
  }

  const isStacked = chartType === 'stacked-bar';
  const isGrouped = chartType === 'grouped-bar';
  const isHorizontal = chartType === 'horizontal-bar';
  const keys = (isStacked || isGrouped) && seriesKeys.length > 0 ? seriesKeys : ['value'];

  const outerR = Math.min(90, Math.floor(height * 0.32));
  const innerR = chartType === 'donut' ? Math.floor(outerR * 0.58) : 0;

  return (
    <div className="w-full overflow-hidden" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" debounce={150}>
        {chartType === 'pie' || chartType === 'donut' ? (
          <PieChart>
            <Pie
              data={flatData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="46%"
              innerRadius={innerR}
              outerRadius={outerR}
              isAnimationActive={false}
              label={config.showLabels}
            >
              {flatData.map((_, idx) => (
                <Cell key={idx} fill={TEAL_PALETTE[idx % TEAL_PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip />
            {config.showLegend !== false && <Legend wrapperStyle={{ fontSize: '10px' }} />}
          </PieChart>
        ) : chartType === 'line' ? (
          <LineChart data={flatData} margin={{ top: 16, right: 20, bottom: 10, left: 0 }}>
            {config.showGrid !== false && <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />}
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis padding={{ top: 20 }} tick={{ fontSize: 11 }} />
            <Tooltip />
            {config.showLegend !== false && <Legend />}
            <Line type="monotone" dataKey="value" stroke={primaryColor} strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
          </LineChart>
        ) : chartType === 'area' ? (
          <AreaChart data={flatData} margin={{ top: 16, right: 20, bottom: 10, left: 0 }}>
            {config.showGrid !== false && <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />}
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis padding={{ top: 20 }} tick={{ fontSize: 11 }} />
            <Tooltip />
            {config.showLegend !== false && <Legend />}
            <Area type="monotone" dataKey="value" stroke={primaryColor} fill="#E9F0F0" strokeWidth={2} isAnimationActive={false} />
          </AreaChart>
        ) : chartType === 'scatter' ? (
          <ScatterChart margin={{ top: 16, right: 20, bottom: 10, left: 0 }}>
            {config.showGrid !== false && <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />}
            <XAxis type="category" dataKey="name" allowDuplicatedCategory={false} tick={{ fontSize: 11 }} />
            <YAxis type="number" dataKey="value" padding={{ top: 20 }} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Scatter data={flatData} fill={primaryColor} isAnimationActive={false} />
          </ScatterChart>
        ) : (
          <BarChart
            data={flatData}
            layout={isHorizontal ? 'vertical' : 'horizontal'}
            margin={{ top: 16, right: 20, bottom: 10, left: isHorizontal ? 30 : 0 }}
          >
            {config.showGrid !== false && <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />}
            {isHorizontal ? (
              <>
                <XAxis type="number" padding={{ right: 20 }} tick={{ fontSize: 10 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={105}
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v) => (String(v).length > 14 ? `${String(v).slice(0, 14)}…` : v)}
                />
              </>
            ) : (
              <>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis padding={{ top: 16 }} tick={{ fontSize: 10 }} />
              </>
            )}
            <Tooltip />
            {config.showLegend !== false && <Legend wrapperStyle={{ fontSize: '10px' }} />}
            {keys.map((k, idx) => (
              <Bar
                key={k}
                dataKey={k}
                barSize={26}
                maxBarSize={34}
                isAnimationActive={false}
                stackId={isStacked ? 'stack' : undefined}
                fill={idx === 0 ? primaryColor : TEAL_PALETTE[idx % TEAL_PALETTE.length]}
                radius={isStacked ? 0 : [4, 4, 0, 0]}
              >
                {config.showLabels && <LabelList position={isHorizontal ? 'right' : 'top'} fontSize={10} />}
              </Bar>
            ))}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
});

export default GraphRenderer;
