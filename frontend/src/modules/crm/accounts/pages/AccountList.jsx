import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import CRMHeader from '../../shared/components/CRMHeader';
import AccountTable from '../components/AccountTable';
import accountApi from '../services/accountApi';
import crmSharedApi from '../../shared/services/crmSharedApi';
import AddRemarksModal from '../../../../features/remarks/components/AddRemarksModal';
import AdvancedFiltersPopup from '../../../../shared/components/filters/AdvancedFiltersPopup';
import ActiveFilterChips from '../../../../shared/components/filters/ActiveFilterChips';
import {
  buildFilterChips,
  countActiveFilters,
  removeFilterChip,
  serializeFiltersToParams
} from '../../../../shared/components/filters/filterUtils';
import ACCOUNT_FILTER_CONFIG from '../config/accountFilterConfig';
import {
  ACCOUNT_COLUMN_GROUPS,
  ACCOUNT_VIEW_TEMPLATES,
  buildAccountColumnRegistry
} from '../config/accountColumnRegistry.jsx';
import useTableViews from '../../../../shared/hooks/useTableViews';
import TableViewSelector from '../../../../shared/components/views/TableViewSelector';
import TableViewEditorDrawer from '../../../../shared/components/views/TableViewEditorDrawer';
import ManageTableViewsModal from '../../../../shared/components/views/ManageTableViewsModal';

export const AccountList = ({ portal = 'admin', onlyMine = false }) => {
  const navigate = useNavigate();
  const base = portal === 'admin' ? '/admin/crm' : '/user/crm';
  const scope = portal === 'admin' ? 'admin' : 'user';

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [remarkAccount, setRemarkAccount] = useState(null);
  const [userOptions, setUserOptions] = useState([]);

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState({});
  const [facets, setFacets] = useState({});
  const [loadingFacets, setLoadingFacets] = useState(false);
  const abortRef = useRef(null);

  const [viewEditorOpen, setViewEditorOpen] = useState(false);
  const [editingView, setEditingView] = useState(null);
  const [manageViewsOpen, setManageViewsOpen] = useState(false);

  const {
    views,
    activeViewId,
    activeView,
    selectView,
    createView,
    updateView,
    deleteView,
    setDefaultView
  } = useTableViews({ moduleKey: 'accounts', scope });

  const columnRegistry = useMemo(() => buildAccountColumnRegistry(), []);

  useEffect(() => {
    crmSharedApi.getUserOptions().then(setUserOptions).catch(() => setUserOptions([]));
  }, []);

  const filterParams = useMemo(
    () => serializeFiltersToParams(appliedFilters, ACCOUNT_FILTER_CONFIG),
    [appliedFilters]
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(appliedFilters, ACCOUNT_FILTER_CONFIG),
    [appliedFilters]
  );

  const filterChips = useMemo(
    () => buildFilterChips(appliedFilters, ACCOUNT_FILTER_CONFIG, facets),
    [appliedFilters, facets]
  );

  const fetchAccounts = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const res = await accountApi.list(
        { search, page: 1, limit: 200, ...filterParams },
        onlyMine,
        controller.signal
      );
      setItems(res.items || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      if (err?.name !== 'CanceledError' && err?.code !== 'ERR_CANCELED') {
        setItems([]);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }, [search, page, onlyMine, filterParams]);

  useEffect(() => {
    const timer = setTimeout(fetchAccounts, 250);
    return () => clearTimeout(timer);
  }, [fetchAccounts]);

  useEffect(() => {
    if (!filtersOpen) return;
    const controller = new AbortController();
    setLoadingFacets(true);
    accountApi
      .getFilterOptions({ onlyMine, search, ...filterParams }, controller.signal)
      .then((data) => setFacets(data || {}))
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoadingFacets(false);
      });
    return () => controller.abort();
  }, [filtersOpen, onlyMine, search, filterParams]);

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

      <div className="bg-white rounded-2xl p-4 sm:p-6 space-y-3">
        <ActiveFilterChips
          chips={filterChips}
          onRemoveChip={(chip) => {
            setAppliedFilters((prev) => removeFilterChip(prev, chip));
            setPage(1);
          }}
          onClearAll={() => {
            setAppliedFilters({});
            setPage(1);
          }}
        />

        <AccountTable
          items={items}
          loading={loading}
          role={portal === 'admin' ? 'admin' : 'user'}
          activeView={activeView}
          onViewAccount={(id) => navigate(`${base}/accounts/${id}`)}
          onAddRemark={(row) => setRemarkAccount(row)}
          toolbarBeforeDatesSlot={
            <TableViewSelector
              views={views}
              activeViewId={activeViewId}
              activeView={activeView}
              onSelectView={selectView}
              onCreateNew={() => {
                setEditingView(null);
                setViewEditorOpen(true);
              }}
              onManageViews={() => setManageViewsOpen(true)}
            />
          }
          externalFiltersCount={activeFilterCount}
          onClearExternalFilters={() => {
            setAppliedFilters({});
            setPage(1);
          }}
          onFilterOpenChange={setFiltersOpen}
          renderFilterPopup={({ isOpen, onClose }) => (
            <AdvancedFiltersPopup
              isOpen={isOpen}
              onClose={onClose}
              config={ACCOUNT_FILTER_CONFIG}
              appliedFilters={appliedFilters}
              facets={facets}
              loadingFacets={loadingFacets}
              onChangeFilters={(nextFilters) => {
                setAppliedFilters(nextFilters);
                setPage(1);
              }}
            />
          )}
        />
      </div>

      <TableViewEditorDrawer
        isOpen={viewEditorOpen}
        onClose={() => {
          setViewEditorOpen(false);
          setEditingView(null);
        }}
        columnRegistry={columnRegistry}
        columnGroups={ACCOUNT_COLUMN_GROUPS}
        templates={ACCOUNT_VIEW_TEMPLATES}
        existingViews={views}
        editingView={editingView}
        onSave={async (payload) => {
          if (editingView) await updateView(editingView.id, payload);
          else await createView(payload);
        }}
      />

      <ManageTableViewsModal
        isOpen={manageViewsOpen}
        onClose={() => setManageViewsOpen(false)}
        views={views}
        onCreateNew={() => {
          setEditingView(null);
          setViewEditorOpen(true);
        }}
        onEditView={(view) => {
          setEditingView(view);
          setViewEditorOpen(true);
        }}
        onDeleteView={deleteView}
        onSetDefault={setDefaultView}
      />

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
