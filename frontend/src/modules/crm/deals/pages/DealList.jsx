import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import CRMHeader from '../../shared/components/CRMHeader';
import DealTable from '../components/DealTable';
import dealApi from '../services/dealApi';
import dealService from '../../../deals/services/dealService';
import usePermissions from '../../../../shared/hooks/usePermissions';
import { PERMISSIONS } from '../../../../shared/constants/permissions';
import ReassignDealModal from '../../../deals/modals/ReassignDealModal';
import DealChangeStatusModal from '../../../deals/modals/DealChangeStatusModal';
import ReminderModal from '../../shared/components/ReminderModal';
import QuotationModal from '../../shared/components/QuotationModal';
import ConfirmDialog from '../../shared/components/ConfirmDialog';
import crmSharedApi from '../../shared/services/crmSharedApi';
import AdvancedFiltersPopup from '../../../../shared/components/filters/AdvancedFiltersPopup';
import ActiveFilterChips from '../../../../shared/components/filters/ActiveFilterChips';
import {
  buildFilterChips,
  countActiveFilters,
  removeFilterChip,
  serializeFiltersToParams
} from '../../../../shared/components/filters/filterUtils';
import DEAL_FILTER_CONFIG from '../config/dealFilterConfig';
import {
  DEAL_COLUMN_GROUPS,
  DEAL_VIEW_TEMPLATES,
  buildDealColumnRegistry
} from '../config/dealColumnRegistry.jsx';
import useTableViews from '../../../../shared/hooks/useTableViews';
import TableViewSelector from '../../../../shared/components/views/TableViewSelector';
import TableViewEditorDrawer from '../../../../shared/components/views/TableViewEditorDrawer';
import ManageTableViewsModal from '../../../../shared/components/views/ManageTableViewsModal';

export const DealList = ({ portal = 'admin', onlyMine = false }) => {
  const navigate = useNavigate();
  const base = portal === 'admin' ? '/admin/crm' : '/user/crm';
  const scope = portal === 'admin' ? 'admin' : 'user';
  const { can } = usePermissions();

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [reassignDeal, setReassignDeal] = useState(null);
  const [statusDeal, setStatusDeal] = useState(null);
  const [reminderDeal, setReminderDeal] = useState(null);
  const [quoteDeal, setQuoteDeal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [userOptions, setUserOptions] = useState([]);

  const [searchParams] = useSearchParams();
  const initialStage = searchParams.get('status') || searchParams.get('stage');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState(() =>
    initialStage ? { stages: [initialStage] } : {}
  );

  useEffect(() => {
    if (initialStage) {
      setAppliedFilters((prev) => ({ ...prev, stages: [initialStage] }));
      setPage(1);
    }
  }, [initialStage]);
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
  } = useTableViews({ moduleKey: 'deals', scope });

  const columnRegistry = useMemo(() => buildDealColumnRegistry({ showDealType: onlyMine }), [onlyMine]);

  useEffect(() => {
    crmSharedApi.getUserOptions().then(setUserOptions).catch(() => setUserOptions([]));
  }, []);

  const filterParams = useMemo(
    () => serializeFiltersToParams(appliedFilters, DEAL_FILTER_CONFIG),
    [appliedFilters]
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(appliedFilters, DEAL_FILTER_CONFIG),
    [appliedFilters]
  );

  const filterChips = useMemo(
    () => buildFilterChips(appliedFilters, DEAL_FILTER_CONFIG, facets),
    [appliedFilters, facets]
  );

  const fetchDeals = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const res = await dealApi.list(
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
    const timer = setTimeout(fetchDeals, 250);
    return () => clearTimeout(timer);
  }, [fetchDeals]);

  useEffect(() => {
    if (!filtersOpen) return;
    const controller = new AbortController();
    setLoadingFacets(true);
    dealApi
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

        <DealTable
          items={items}
          loading={loading}
          role={portal === 'admin' ? 'admin' : 'employee'}
          showDealType={onlyMine}
          activeView={activeView}
          canReassign={can(PERMISSIONS.DEALS_REASSIGN)}
          canDelete={can(PERMISSIONS.DEALS_DELETE)}
          onViewDeal={(id) => navigate(`${base}/deals/${id}`)}
          onAddReminder={(deal) => setReminderDeal(deal)}
          onChangeStatus={(deal) => setStatusDeal(deal)}
          onGenerateQuotation={(id) => {
            const found = items.find((d) => (d.id || d._id) === id);
            setQuoteDeal(found || { id, _id: id });
          }}
          onReassignDeal={(deal) => setReassignDeal(deal)}
          onDeleteDeal={(deal, id) => setDeleteTarget({ deal, id })}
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
              config={DEAL_FILTER_CONFIG}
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
        columnGroups={DEAL_COLUMN_GROUPS}
        templates={DEAL_VIEW_TEMPLATES}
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

      <ReassignDealModal
        isOpen={Boolean(reassignDeal)}
        deal={reassignDeal}
        onClose={() => setReassignDeal(null)}
        onReassigned={fetchDeals}
      />
      <DealChangeStatusModal
        isOpen={Boolean(statusDeal)}
        deal={statusDeal}
        onClose={() => setStatusDeal(null)}
        onUpdated={fetchDeals}
      />
      <ReminderModal
        isOpen={Boolean(reminderDeal)}
        onClose={() => setReminderDeal(null)}
        entityType="deal"
        entityId={reminderDeal?.id || reminderDeal?._id || ''}
        userOptions={userOptions}
        onCreated={fetchDeals}
      />
      <QuotationModal
        isOpen={Boolean(quoteDeal)}
        mode="create"
        onClose={() => setQuoteDeal(null)}
        entityType="deal"
        entityId={quoteDeal?.id || quoteDeal?._id || ''}
        customerName={quoteDeal?.customerName || quoteDeal?.linkedAccountName || ''}
        projectName={quoteDeal?.projectName || quoteDeal?.dealName || ''}
        onCreated={fetchDeals}
      />
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Deal"
        message={`Delete deal ${deleteTarget?.deal?.dealNumber || ''}? This action cannot be undone.`}
        confirmLabel="Delete Deal"
        variant="danger"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget?.id) return;
          setDeleting(true);
          try {
            await dealService.deleteDeal(deleteTarget.id);
            setDeleteTarget(null);
            fetchDeals();
          } finally {
            setDeleting(false);
          }
        }}
      />
    </div>
  );
};

export default DealList;
