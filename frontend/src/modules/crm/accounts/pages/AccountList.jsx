import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import CRMHeader from '../../shared/components/CRMHeader';
import AccountTable from '../components/AccountTable';
import accountApi from '../services/accountApi';
import crmSharedApi from '../../shared/services/crmSharedApi';
import AddRemarksModal from '../../../../features/remarks/components/AddRemarksModal';

export const AccountList = ({ portal = 'admin', onlyMine = false }) => {
  const navigate = useNavigate();
  const base = portal === 'admin' ? '/admin/crm' : '/user/crm';

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [remarkAccount, setRemarkAccount] = useState(null);
  const [userOptions, setUserOptions] = useState([]);

  useEffect(() => {
    crmSharedApi.getUserOptions().then(setUserOptions).catch(() => setUserOptions([]));
  }, []);

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await accountApi.list({ search, page: 1, limit: 200 }, onlyMine);
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [search, page, onlyMine]);

  useEffect(() => {
    const timer = setTimeout(fetchAccounts, 250);
    return () => clearTimeout(timer);
  }, [fetchAccounts]);

  return (
    <div className="w-full space-y-5 pb-8 font-sans">
      <CRMHeader
        title={onlyMine ? 'My Accounts' : 'Search Accounts'}
        subtitle={
          onlyMine
            ? 'Accounts created by or assigned to your account.'
            : 'Search and filter permitted Sales CRM accounts.'
        }
        actions={
          <button
            type="button"
            onClick={() => navigate(`${base}/accounts/new`)}
            className="px-4 py-2 rounded-md bg-[#31747d] text-white text-xs sm:text-sm font-semibold hover:bg-[#275e65] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus size={15} />
            <span>Add Account</span>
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
            placeholder="Search by Account ID, Name, Project, Mobile or Owner..."
            className="w-full h-10 pl-9 pr-3 bg-white border border-gray-200 rounded-lg text-sm text-[#1F2937] placeholder:text-[#6B7280] focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <AccountTable
          items={items}
          loading={loading}
          role={portal === 'admin' ? 'admin' : 'user'}
          onViewAccount={(id) => navigate(`${base}/accounts/${id}`)}
          onAddRemark={(row) => setRemarkAccount(row)}
        />
      </div>

      <AddRemarksModal
        isOpen={Boolean(remarkAccount)}
        onClose={() => setRemarkAccount(null)}
        entityType="account"
        entityId={remarkAccount?._id}
        entityData={remarkAccount || {}}
        userOptions={userOptions}
        onSuccess={fetchAccounts}
      />
    </div>
  );
};

export default AccountList;
