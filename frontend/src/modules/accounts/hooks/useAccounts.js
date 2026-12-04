import { useCallback, useEffect, useState } from 'react';
import accountService from '../services/accountService';
import useDebounce from '../../../shared/hooks/useDebounce';

export const useAccounts = ({ mode = 'my' } = {}) => {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 250);
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const fetcher = mode === 'my' ? accountService.listMyAccounts : accountService.searchAccounts;
      const res = await fetcher({ search: debouncedSearch, status, page, limit });
      setItems(res?.items || []);
      setPagination(res?.pagination || { page, limit, total: 0, totalPages: 1 });
    } catch {
      setItems([]);
      setPagination({ page: 1, limit, total: 0, totalPages: 1 });
    } finally {
      setLoading(false);
    }
  }, [mode, debouncedSearch, status, page, limit]);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    search,
    setSearch: (val) => {
      setSearch(val);
      setPage(1);
    },
    status,
    setStatus: (val) => {
      setStatus(val);
      setPage(1);
    },
    page,
    setPage,
    limit,
    setLimit: (val) => {
      setLimit(Math.min(100, Math.max(1, val)));
      setPage(1);
    },
    items,
    pagination,
    loading,
    reload
  };
};

export default useAccounts;
