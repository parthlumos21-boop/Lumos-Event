import { useCallback, useEffect, useState } from 'react';
import accountQuotationApi from '../services/accountQuotationApi';

export const useAccountQuotations = ({ enabled = true, search = '', status = '', sortBy = 'createdAt', sortDir = 'desc', page = 1, limit = 15 }) => {
  const [data, setData] = useState({ items: [], total: 0, page: 1, limit, totalPages: 1 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchList = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError('');
    try {
      const res = await accountQuotationApi.list({ search, status, sortBy, sortDir, page, limit });
      setData(res || { items: [], total: 0, page: 1, limit, totalPages: 1 });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load account quotations.');
    } finally {
      setLoading(false);
    }
  }, [enabled, search, status, sortBy, sortDir, page, limit]);

  useEffect(() => {
    const t = setTimeout(fetchList, 200);
    return () => clearTimeout(t);
  }, [fetchList]);

  return { ...data, loading, error, reload: fetchList };
};

export default useAccountQuotations;
