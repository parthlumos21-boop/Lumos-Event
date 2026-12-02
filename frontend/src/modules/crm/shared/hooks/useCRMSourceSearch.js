import { useState, useEffect, useCallback } from 'react';
import crmSharedApi from '../services/crmSharedApi';

export const useCRMSourceSearch = (enabled = false) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const runSearch = useCallback(async (q) => {
    setLoading(true);
    try {
      const items = await crmSharedApi.searchCustomers(q);
      setResults(items);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!enabled || !trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }
    const timer = setTimeout(() => {
      runSearch(trimmed);
    }, 280);
    return () => clearTimeout(timer);
  }, [enabled, query, runSearch]);

  return {
    query,
    setQuery,
    results,
    loading,
    refresh: () => runSearch(query)
  };
};

export default useCRMSourceSearch;
