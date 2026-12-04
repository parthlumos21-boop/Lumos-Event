import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import CRMHeader from '../../crm/shared/components/CRMHeader';
import DataTable from '../../../shared/tables/DataTable';
import DebouncedSearchInput from '../../../shared/forms/DebouncedSearchInput';
import usePermissions from '../../../shared/hooks/usePermissions';
import { PERMISSIONS } from '../../../shared/constants/permissions';
import { getDealColumns } from '../constants/dealColumns';
import useDeals from '../hooks/useDeals';
import dealService from '../services/dealService';
import ReassignDealModal from '../modals/ReassignDealModal';
import DealChangeStatusModal from '../modals/DealChangeStatusModal';
import AddDealReminderModal from '../modals/AddDealReminderModal';

export const DealsListView = ({ portal = 'admin', mode = 'view' }) => {
  const navigate = useNavigate();
  const { isAdmin, can } = usePermissions();
  const isViewMode = mode === 'view';
  const baseViewPath = portal === 'admin' ? '/admin/deals/view' : '/deals/view';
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
  } = useDeals({ mode });

  const [reassignDeal, setReassignDeal] = useState(null);
  const [statusDeal, setStatusDeal] = useState(null);
  const [reminderDeal, setReminderDeal] = useState(null);

  const handleDeleteDeal = async (deal, id) => {
    if (!window.confirm(`Delete deal ${deal?.dealNumber || ''}?`)) return;
    try {
      await dealService.deleteDeal(id);
      reload();
    } catch {
      // handled silently or by global interceptor
    }
  };

  const columns = useMemo(
    () =>
      getDealColumns({
        isAdmin,
        isSearch: !isViewMode,
        canReassign: can(PERMISSIONS.DEALS_REASSIGN),
        canDelete: can(PERMISSIONS.DEALS_DELETE),
        actions: {
          onViewDeal: (_, id) => navigate(`${baseViewPath}/${id}`),
          onViewConvertedDeal: (_, id) => navigate(`${baseViewPath}/${id}`),
          onManageDeal: (_, id) => navigate(`${baseViewPath}/${id}`),
          onAddReminder: (deal) => setReminderDeal(deal),
          onChangeStatus: (deal) => setStatusDeal(deal),
          onGenerateQuotation: (_, id) => navigate(`${baseViewPath}/${id}?action=quotation`),
          onReassignDeal: (deal) => setReassignDeal(deal),
          onDeleteDeal: handleDeleteDeal
        }
      }),
    [isAdmin, isViewMode, can, navigate, baseViewPath]
  );

  return (
    <div className="w-full space-y-4 pb-8 font-sans">
      <CRMHeader
        title={isViewMode ? 'View Deals' : 'Search Deals'}
        subtitle={
          isViewMode
            ? 'Deals assigned to your ownership or owner code.'
            : 'Search permitted Lumos ERP deals.'
        }
        actions={
          <button
            type="button"
            onClick={() => navigate(newAccountPath)}
            className="px-3.5 py-2 rounded-lg bg-[#31747d] text-white text-xs font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus size={14} />
            <span>New Deal / Account</span>
          </button>
        }
      />

      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-gray-200/70 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <DebouncedSearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by Deal No, Customer, Project..."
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
          emptyMessage="No deals match your filter."
        />
      </div>

      <ReassignDealModal
        isOpen={Boolean(reassignDeal)}
        deal={reassignDeal}
        onClose={() => setReassignDeal(null)}
        onReassigned={reload}
      />
      <DealChangeStatusModal
        isOpen={Boolean(statusDeal)}
        deal={statusDeal}
        onClose={() => setStatusDeal(null)}
        onUpdated={reload}
      />
      <AddDealReminderModal
        isOpen={Boolean(reminderDeal)}
        deal={reminderDeal}
        onClose={() => setReminderDeal(null)}
        onAdded={reload}
      />
    </div>
  );
};

export const ViewDealsPage = ({ portal = 'admin' }) => <DealsListView portal={portal} mode="view" />;
export const SearchDealsPage = ({ portal = 'admin' }) => <DealsListView portal={portal} mode="search" />;

export default DealsListView;
