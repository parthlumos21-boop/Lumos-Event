import { useState, useMemo, useCallback, useEffect } from 'react';

const INITIAL_CONFIG = {
  format: 'xlsx',
  reportName: 'Lumos Guest Report',
  includeHeaders: true,
  dateFormat: 'DD/MM/YYYY',
  includeGeneratedDate: true
};

const hasInvalidDateRange = (targetFilters) => {
  const start = targetFilters.eventDateFrom || targetFilters.from;
  const end = targetFilters.eventDateTo || targetFilters.to;
  return Boolean(start && end && new Date(start) > new Date(end));
};

/**
 * Reusable export builder state hook for filter count, column selection/ordering, and export execution.
 */
export const useExportBuilder = ({
  fields = [],
  defaultSelectedKeys = [],
  initialFilters = {},
  defaultReportName = 'Lumos Report',
  fetchCount,
  generateExport
}) => {
  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [matchingCount, setMatchingCount] = useState(null);
  const [counting, setCounting] = useState(false);

  const [selectedKeys, setSelectedKeys] = useState(() =>
    Array.from(new Set(defaultSelectedKeys))
  );

  const [exportConfig, setExportConfig] = useState({
    ...INITIAL_CONFIG,
    reportName: defaultReportName
  });

  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const fieldMap = useMemo(
    () => new Map(fields.map((f) => [f.key, f])),
    [fields]
  );

  const selectedColumns = useMemo(
    () => selectedKeys.map((k) => fieldMap.get(k)).filter(Boolean),
    [selectedKeys, fieldMap]
  );

  const runCount = useCallback(
    async (targetFilters) => {
      if (!fetchCount) return;
      if (hasInvalidDateRange(targetFilters)) {
        setError('Event Date From cannot be after Event Date To.');
        return;
      }
      setCounting(true);
      setError('');
      try {
        const count = await fetchCount(targetFilters);
        setMatchingCount(count);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to fetch matching record count.');
      } finally {
        setCounting(false);
      }
    },
    [fetchCount]
  );

  useEffect(() => {
    runCount(initialFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateFilter = useCallback((name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  }, []);

  const applyFilters = useCallback(() => {
    setAppliedFilters(filters);
    runCount(filters);
  }, [filters, runCount]);

  const clearFilters = useCallback(() => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    runCount(initialFilters);
  }, [initialFilters, runCount]);

  const toggleColumn = useCallback((key) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }, []);

  const selectMultipleColumns = useCallback((keysToAdd) => {
    setSelectedKeys((prev) => {
      const nextSet = new Set(prev);
      const next = [...prev];
      for (const k of keysToAdd) {
        if (!nextSet.has(k)) {
          nextSet.add(k);
          next.push(k);
        }
      }
      return next;
    });
  }, []);

  const unselectMultipleColumns = useCallback((keysToRemove) => {
    const removeSet = new Set(keysToRemove);
    setSelectedKeys((prev) => prev.filter((k) => !removeSet.has(k)));
  }, []);

  const removeColumn = useCallback((key) => {
    setSelectedKeys((prev) => prev.filter((k) => k !== key));
  }, []);

  const clearColumns = useCallback(() => {
    setSelectedKeys([]);
  }, []);

  const reorderColumns = useCallback((fromIndex, toIndex) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    setSelectedKeys((prev) => {
      if (fromIndex >= prev.length || toIndex >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  }, []);

  const updateConfig = useCallback((name, value) => {
    setExportConfig((prev) => ({ ...prev, [name]: value }));
  }, []);

  const resetAll = useCallback(() => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setSelectedKeys(Array.from(new Set(defaultSelectedKeys)));
    setExportConfig({ ...INITIAL_CONFIG, reportName: defaultReportName });
    setError('');
    runCount(initialFilters);
  }, [initialFilters, defaultSelectedKeys, defaultReportName, runCount]);

  const handleGenerate = useCallback(async () => {
    setError('');
    if (hasInvalidDateRange(appliedFilters)) {
      setError('Event Date From cannot be after Event Date To.');
      return;
    }
    if (selectedKeys.length === 0) {
      setError('Please select at least one column before generating the report.');
      return;
    }

    setExporting(true);
    try {
      await generateExport({
        filters: appliedFilters,
        columns: selectedKeys,
        format: exportConfig.format,
        options: {
          reportName: exportConfig.reportName,
          includeHeaders: exportConfig.includeHeaders,
          dateFormat: exportConfig.dateFormat,
          includeGeneratedDate: exportConfig.includeGeneratedDate
        }
      });
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to generate export file. Please try again.');
    } finally {
      setExporting(false);
    }
  }, [appliedFilters, selectedKeys, exportConfig, generateExport]);

  return {
    filters,
    appliedFilters,
    matchingCount,
    counting,
    selectedKeys,
    selectedColumns,
    exportConfig,
    exporting,
    error,
    setError,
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
  };
};

export default useExportBuilder;
