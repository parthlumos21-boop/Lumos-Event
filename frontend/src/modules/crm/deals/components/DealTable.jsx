import React, { useMemo } from 'react';
import Table from '../../../../components/common/Table';
import { buildDealColumnRegistry } from '../config/dealColumnRegistry.jsx';
import { deriveOrderedColumns } from '../../../../shared/hooks/useTableViews';

export const DealTable = ({
  items = [],
  loading = false,
  role = 'admin',
  showDealType = false,
  canReassign = false,
  canDelete = false,
  onViewDeal,
  onAddReminder,
  onChangeStatus,
  onGenerateQuotation,
  onReassignDeal,
  onDeleteDeal,
  activeView = null,
  toolbarBeforeDatesSlot = null,
  externalFiltersCount = 0,
  onClearExternalFilters,
  onFilterOpenChange,
  renderFilterPopup
}) => {
  const registry = useMemo(
    () =>
      buildDealColumnRegistry({
        showDealType,
        canReassign,
        canDelete,
        onViewDeal,
        onAddReminder,
        onChangeStatus,
        onGenerateQuotation,
        onReassignDeal,
        onDeleteDeal
      }),
    [
      showDealType,
      canReassign,
      canDelete,
      onViewDeal,
      onAddReminder,
      onChangeStatus,
      onGenerateQuotation,
      onReassignDeal,
      onDeleteDeal
    ]
  );

  const columns = useMemo(
    () => deriveOrderedColumns(registry, activeView),
    [registry, activeView]
  );

  return (
    <Table
      columns={columns}
      data={items}
      keyField="_id"
      pageSize={10}
      role={role}
      showRowNumber={false}
      toolbarBeforeDatesSlot={toolbarBeforeDatesSlot}
      externalFiltersCount={externalFiltersCount}
      onClearExternalFilters={onClearExternalFilters}
      onFilterOpenChange={onFilterOpenChange}
      renderFilterPopup={renderFilterPopup}
      onRowDoubleClick={(row) => onViewDeal?.(row._id)}
      emptyMessage={loading ? 'Loading deal records...' : 'No deals found matching your criteria.'}
    />
  );
};

export default DealTable;
