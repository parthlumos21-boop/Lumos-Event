import { useCallback, useEffect, useState } from 'react';
import remarkApi from '../services/remarkApi';

export const useAccountRemarks = (accountId, page = 1, limit = 15) => {
  const [data, setData] = useState({ items: [], total: 0, page: 1, limit, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!accountId) return;
    setLoading(true);
    setError('');
    try {
      const res = await remarkApi.getAccountRemarks(accountId, page, limit);
      setData(res || { items: [], total: 0, page: 1, limit, totalPages: 1 });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load remarks.');
    } finally {
      setLoading(false);
    }
  }, [accountId, page, limit]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...data, loading, error, reload: load };
};

export default useAccountRemarks;
