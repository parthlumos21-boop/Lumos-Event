import { useCallback, useEffect, useState } from 'react';
import navigationApi from './navigationApi';

export function useNavigationViews(enabled = true) {
  const [tabs, setTabs] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const items = await navigationApi.listForCurrentUser();
      setTabs(Array.isArray(items) ? items : []);
    } catch {
      // Keep existing tabs on transient network error
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createTab = useCallback(
    async (payload) => {
      const created = await navigationApi.create(payload);
      await refresh();
      return created;
    },
    [refresh]
  );

  const updateTab = useCallback(
    async (id, payload) => {
      const updated = await navigationApi.update(id, payload);
      await refresh();
      return updated;
    },
    [refresh]
  );

  const deleteTab = useCallback(
    async (id) => {
      await navigationApi.remove(id);
      await refresh();
    },
    [refresh]
  );

  return {
    tabs,
    loading,
    refresh,
    createTab,
    updateTab,
    deleteTab
  };
}

export default useNavigationViews;
