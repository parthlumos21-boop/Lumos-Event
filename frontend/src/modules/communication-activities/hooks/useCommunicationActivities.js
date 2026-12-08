import { useCallback, useEffect, useState } from 'react';
import communicationActivityApi from '../services/communicationActivityApi';

export function useCommunicationActivities({ isAdmin = false }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [entityType, setEntityType] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const fetchActivities = useCallback(
    async (cursor = null, append = false) => {
      try {
        if (append) setLoadingMore(true);
        else setLoading(true);
        setError('');

        const res = await communicationActivityApi.list({
          search: search.trim() || undefined,
          category: category || undefined,
          entityType: entityType || undefined,
          employeeId: isAdmin && employeeId ? employeeId : undefined,
          fromDate: fromDate || undefined,
          toDate: toDate || undefined,
          cursor: cursor || undefined,
          limit: 20
        });

        const fetched = res?.items || [];
        setItems((prev) => (append ? [...prev, ...fetched] : fetched));
        setNextCursor(res?.nextCursor || null);
        setHasMore(Boolean(res?.hasMore));
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load communication activities.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [search, category, entityType, employeeId, fromDate, toDate, isAdmin]
  );

  useEffect(() => {
    fetchActivities(null, false);
  }, [fetchActivities]);

  const loadMore = () => {
    if (hasMore && nextCursor && !loadingMore) {
      fetchActivities(nextCursor, true);
    }
  };

  return {
    items,
    loading,
    loadingMore,
    error,
    hasMore,
    search,
    setSearch,
    category,
    setCategory,
    entityType,
    setEntityType,
    employeeId,
    setEmployeeId,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    loadMore,
    refresh: () => fetchActivities(null, false)
  };
}
