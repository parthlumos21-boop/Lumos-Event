import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ExportPageHeader from '../exportBuilder/ExportPageHeader';
import ExportFiltersCard from '../exportBuilder/ExportFiltersCard';
import ColumnManager from '../exportBuilder/ColumnManager';
import ExportConfigurationCard from '../exportBuilder/ExportConfigurationCard';
import {
  GUEST_EXPORT_FIELDS,
  DEFAULT_GUEST_EXPORT_KEYS,
  INITIAL_GUEST_EXPORT_FILTERS
} from '../../config/guestExportFields';
import guestExportService from '../../services/guestExportService';
import useExportBuilder from '../../hooks/useExportBuilder';

export const GuestExportPage = ({ portal = 'admin' }) => {
  const navigate = useNavigate();
  const backPath = portal === 'admin' ? '/admin/guests' : '/users/all';

  const [filterOptions, setFilterOptions] = useState({});
  const [optionsLoading, setOptionsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setOptionsLoading(true);
    guestExportService
      .getFilterOptions()
      .then((opts) => {
        if (active) setFilterOptions(opts || {});
      })
      .catch(() => {
        if (active) setFilterOptions({});
      })
      .finally(() => {
        if (active) setOptionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const {
    filters,
    appliedFilters,
    matchingCount,
    counting,
    selectedKeys,
    selectedColumns,
    exportConfig,
    exporting,
    error,
    updateFilter,
    applyFilters,
    clearFilters,
    toggleColumn,
    selectMultipleColumns,
    unselectMultipleColumns,
    removeColumn,
    clearColumns,
    reorderColumns,
    updateConfig,
    resetAll,
    handleGenerate
  } = useExportBuilder({
    fields: GUEST_EXPORT_FIELDS,
    defaultSelectedKeys: DEFAULT_GUEST_EXPORT_KEYS,
    initialFilters: INITIAL_GUEST_EXPORT_FILTERS,
    defaultReportName: 'Lumos Guest Report',
    fetchCount: guestExportService.getMatchingCount,
    generateExport: guestExportService.generateReport
  });

  return (
    <div className="space-y-4 max-w-7xl mx-auto pb-6 font-sans">
      <ExportPageHeader
        title="Guest Export Builder"
        subtitle="Filter lumos_event records, select & order columns, and export to Excel or PDF."
        backLabel="Back to Guests"
        onBack={() => navigate(backPath)}
        onReset={resetAll}
      />

      <ExportFiltersCard
        filters={filters}
        filterOptions={filterOptions}
        optionsLoading={optionsLoading}
        matchingCount={matchingCount}
        counting={counting}
        onUpdateFilter={updateFilter}
        onApply={applyFilters}
        onClear={clearFilters}
      />

      <ColumnManager
        fields={GUEST_EXPORT_FIELDS}
        selectedKeys={selectedKeys}
        selectedColumns={selectedColumns}
        onToggleColumn={toggleColumn}
        onSelectMultiple={selectMultipleColumns}
        onUnselectMultiple={unselectMultipleColumns}
        onRemoveColumn={removeColumn}
        onClearAll={clearColumns}
        onReorderColumns={reorderColumns}
      />

      <ExportConfigurationCard
        config={exportConfig}
        appliedFilters={appliedFilters}
        matchingCount={matchingCount}
        selectedCount={selectedColumns.length}
        exporting={exporting}
        error={error}
        onUpdateConfig={updateConfig}
        onGenerate={handleGenerate}
      />
    </div>
  );
};

export default GuestExportPage;
