import React, { useMemo } from 'react';
import Table from '../../../../components/common/Table';
import { buildAccountColumnRegistry } from '../config/accountColumnRegistry.jsx';
import { deriveOrderedColumns } from '../../../../shared/hooks/useTableViews';

export const AccountTable = ({
  items = [],
  loading = false,
  role = 'admin',
  onViewAccount,
  onAddRemark,
  activeView = null,
  toolbarBeforeDatesSlot = null,
  externalFiltersCount = 0,
  onClearExternalFilters,
  onFilterOpenChange,
  renderFilterPopup
}) => {
  const registry = useMemo(
    () => buildAccountColumnRegistry({ onViewAccount, onAddRemark }),
    [onViewAccount, onAddRemark]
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
      onRowDoubleClick={(row) => onViewAccount?.(row._id)}
      emptyMessage={loading ? 'Loading account records...' : 'No accounts found matching your criteria.'}
    />
  );
};

export default AccountTable;
