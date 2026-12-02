import { useCallback, useEffect, useState } from 'react';
import accountRevisionApi from '../services/accountRevisionApi';

export const useAccountRevisionHistory = (quotationId) => {
  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!quotationId) return;
    setLoading(true);
    setError('');
    try {
      const res = await accountRevisionApi.getHistory(quotationId);
      setHistory(res);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load account revision history.');
    } finally {
      setLoading(false);
    }
  }, [quotationId]);

  useEffect(() => {
    load();
  }, [load]);

  return { history, loading, error, reload: load };
};

export default useAccountRevisionHistory;
