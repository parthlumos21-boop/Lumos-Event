import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import CRMHeader from '../../crm/shared/components/CRMHeader';
import DataTable from '../../../shared/tables/DataTable';
import DebouncedSearchInput from '../../../shared/forms/DebouncedSearchInput';
import usePermissions from '../../../shared/hooks/usePermissions';
import { PERMISSIONS } from '../../../shared/constants/permissions';
import { getAccountColumns } from '../constants/accountColumns';
import useAccounts from '../hooks/useAccounts';
import ReassignAccountModal from '../modals/ReassignAccountModal';

export const AccountsListView = ({ portal = 'admin', mode = 'my' }) => {
  const navigate = useNavigate();
  const { isAdmin, can } = usePermissions();
  const isMyMode = mode === 'my';
  const baseViewPath = portal === 'admin' ? '/admin/accounts/view' : '/accounts/view';
  const newAccountPath = portal === 'admin' ? '/admin/crm/accounts/new' : '/user/crm/accounts/new';

  const {
    search,
    setSearch,
    status,
    setStatus,
    setPage,
    setLimit,
    items,
    pagination,
    loading,
    reload
  } = useAccounts({ mode });

  const [reassignTarget, setReassignTarget] = useState(null);

  const columns = useMemo(
    () =>
      getAccountColumns({
        isAdmin,
        isSearch: !isMyMode,
        onViewAccount: (id) => navigate(`${baseViewPath}/${id}`),
        onReassign: can(PERMISSIONS.ACCOUNTS_REASSIGN) ? (row) => setReassignTarget(row) : null
      }),
    [isAdmin, isMyMode, navigate, baseViewPath, can]
  );

  return (
    <div className="w-full space-y-4 pb-8 font-sans">
      <CRMHeader
        title={isMyMode ? 'My Accounts' : 'Search Accounts'}
        subtitle={
          isMyMode
            ? 'Accounts assigned to your ownership or owner code.'
            : 'Search permitted Lumos ERP accounts.'
        }
        actions={
          <button
            type="button"
            onClick={() => navigate(newAccountPath)}
            className="px-3.5 py-2 rounded-lg bg-[#31747d] text-white text-xs font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Account</span>
          </button>
        }
      />

      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <DebouncedSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by Account No, Name, Project, Mobile..."
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 px-3 border border-gray-200 rounded-lg bg-white text-xs text-gray-700 focus:border-[#31747d] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="qualified">Qualified</option>
            <option value="proposal">Proposal</option>
            <option value="negotiation">Negotiation</option>
            <option value="won">Won</option>
            <option value="lost">Lost</option>
          </select>
        </div>

        <DataTable
          columns={columns}
          items={items}
          loading={loading}
          pagination={pagination}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onRowClick={(row) => navigate(`${baseViewPath}/${row.id || row._id}`)}
          emptyMessage="No accounts match your filter."
        />
      </div>

      <ReassignAccountModal
        isOpen={Boolean(reassignTarget)}
        account={reassignTarget}
        onClose={() => setReassignTarget(null)}
        onReassigned={reload}
      />
    </div>
  );
};

export const MyAccountsPage = ({ portal = 'admin' }) => <AccountsListView portal={portal} mode="my" />;
export const SearchAccountsPage = ({ portal = 'admin' }) => <AccountsListView portal={portal} mode="search" />;

export default AccountsListView;
