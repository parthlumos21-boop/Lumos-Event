import { useCallback, useEffect, useMemo, useState } from 'react';
import dashboardService from '../services/dashboardService';

function getDateRangeForPreset(preset) {
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  const start = new Date(now);

  if (preset === 'today') {
    return { from: to, to };
  }
  if (preset === 'week') {
    const day = start.getDay();
    start.setDate(start.getDate() - (day === 0 ? 6 : day - 1));
    return { from: start.toISOString().slice(0, 10), to };
  }
  if (preset === 'quarter') {
    const qMonth = Math.floor(start.getMonth() / 3) * 3;
    start.setMonth(qMonth, 1);
    return { from: start.toISOString().slice(0, 10), to };
  }
  // default: month
  start.setDate(1);
  return { from: start.toISOString().slice(0, 10), to };
}

export function useDashboardData({ isAdmin = false } = {}) {
  const [datePreset, setDatePreset] = useState('month');
  const [employeeId, setEmployeeId] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadTick, setReloadTick] = useState(0);

  const range = useMemo(() => getDateRangeForPreset(datePreset), [datePreset]);

  const refresh = useCallback(() => setReloadTick((t) => t + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    dashboardService
      .getSummary({
        from: range.from,
        to: range.to,
        employeeId: isAdmin ? employeeId : undefined,
        signal: controller.signal
      })
      .then((res) => {
        setData(res);
      })
      .catch((err) => {
        if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') return;
        setError(err?.response?.data?.message || 'Failed to load dashboard summary.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [range.from, range.to, employeeId, isAdmin, reloadTick]);

  return {
    datePreset,
    setDatePreset,
    employeeId,
    setEmployeeId,
    data,
    loading,
    error,
    refresh
  };
}

export default useDashboardData;
