import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import CRMHeader from '../../shared/components/CRMHeader';
import DealTable from '../components/DealTable';
import dealApi from '../services/dealApi';

export const DealList = ({ portal = 'admin', onlyMine = false }) => {
  const navigate = useNavigate();
  const base = portal === 'admin' ? '/admin/crm' : '/user/crm';

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const fetchDeals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await dealApi.list({ search, page: 1, limit: 200 }, onlyMine);
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [search, page, onlyMine]);

  useEffect(() => {
    const timer = setTimeout(fetchDeals, 250);
    return () => clearTimeout(timer);
  }, [fetchDeals]);

  return (
    <div className="w-full space-y-5 pb-8 font-sans">
      <CRMHeader
        title={onlyMine ? 'My Deals' : 'Search Deals'}
        subtitle={
          onlyMine
            ? 'Deals created by or assigned to your account.'
            : 'Search and filter permitted Sales CRM deals.'
        }
        actions={
          <button
            type="button"
            onClick={() => navigate(`${base}/accounts/new`)}
            className="px-4 py-2 rounded-md bg-[#31747d] text-white text-xs sm:text-sm font-semibold hover:bg-[#275e65] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus size={15} />
            <span>New Deal / Account</span>
          </button>
        }
      />

      <div className="bg-white rounded-2xl p-4 sm:p-6">
        <div className="mb-4 relative max-w-[400px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by Deal ID, Project, Customer, Account ID or Owner..."
            className="w-full h-10 pl-9 pr-3 bg-white border border-gray-200 rounded-lg text-sm text-[#1F2937] placeholder:text-[#6B7280] focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <DealTable
          items={items}
          loading={loading}
          role={portal === 'admin' ? 'admin' : 'user'}
          onViewDeal={(id) => navigate(`${base}/deals/${id}`)}
        />
      </div>
    </div>
  );
};

export default DealList;
