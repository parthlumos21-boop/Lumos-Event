import { useCallback, useEffect, useMemo, useState } from 'react';
import tableViewApi from '../services/tableViewApi';

export const SYSTEM_DEFAULT_VIEW_ID = 'system_default';

export function deriveOrderedColumns(registry = [], activeView = null) {
  if (!activeView || !Array.isArray(activeView.columnConfig?.columns)) {
    return registry.filter((col) => col.defaultVisible);
  }

  const byKey = new Map(registry.map((col) => [col.key, col]));
  const result = [];
  const added = new Set();

  const savedCols = [...activeView.columnConfig.columns].sort((a, b) => (a.order || 0) - (b.order || 0));
  for (const pref of savedCols) {
    const def = byKey.get(pref.key);
    if (!def) continue;
    if (!pref.visible && !def.required) continue;
    if (added.has(def.key)) continue;
    added.add(def.key);
    result.push(pref.width ? { ...def, width: pref.width } : def);
  }

  for (const def of registry) {
    if (def.required && !added.has(def.key)) {
      added.add(def.key);
      result.push(def);
    }
  }

  return result.length > 0 ? result : registry.filter((col) => col.defaultVisible);
}

export function useTableViews({ moduleKey = 'accounts', scope = 'user' }) {
  const normalizedScope = scope === 'admin' ? 'admin' : 'user';
  const [views, setViews] = useState([]);
  const [activeViewId, setActiveViewId] = useState(SYSTEM_DEFAULT_VIEW_ID);
  const [loading, setLoading] = useState(true);

  const loadViews = useCallback(async () => {
    setLoading(true);
    try {
      const list = await tableViewApi.list(moduleKey, normalizedScope);
      setViews(list);
      const defaultView = list.find((v) => v.isDefault);
      setActiveViewId((prev) => {
        if (prev !== SYSTEM_DEFAULT_VIEW_ID && list.some((v) => v.id === prev)) return prev;
        return defaultView ? defaultView.id : SYSTEM_DEFAULT_VIEW_ID;
      });
    } catch {
      setViews([]);
    } finally {
      setLoading(false);
    }
  }, [moduleKey, normalizedScope]);

  useEffect(() => {
    loadViews();
  }, [loadViews]);

  const activeView = useMemo(
    () => (activeViewId === SYSTEM_DEFAULT_VIEW_ID ? null : views.find((v) => v.id === activeViewId) || null),
    [views, activeViewId]
  );

  const createView = async (payload) => {
    const created = await tableViewApi.create(moduleKey, normalizedScope, payload);
    await loadViews();
    if (created?.id) setActiveViewId(created.id);
    return created;
  };

  const updateView = async (id, payload) => {
    const updated = await tableViewApi.update(moduleKey, normalizedScope, id, payload);
    await loadViews();
    if (updated?.id) setActiveViewId(updated.id);
    return updated;
  };

  const deleteView = async (id) => {
    await tableViewApi.remove(moduleKey, normalizedScope, id);
    const remaining = views.filter((v) => v.id !== id);
    setViews(remaining);
    if (activeViewId === id) {
      const fallbackDefault = remaining.find((v) => v.isDefault);
      setActiveViewId(fallbackDefault ? fallbackDefault.id : SYSTEM_DEFAULT_VIEW_ID);
    }
  };

  const setDefaultView = async (id) => {
    const updated = await tableViewApi.setDefault(moduleKey, normalizedScope, id);
    await loadViews();
    return updated;
  };

  return {
    views,
    activeViewId,
    activeView,
    loading,
    selectView: setActiveViewId,
    createView,
    updateView,
    deleteView,
    setDefaultView,
    reload: loadViews
  };
}

export default useTableViews;
