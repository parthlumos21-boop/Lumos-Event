import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Eye,
  GripVertical,
  PieChart,
  Save,
  Settings,
  UserCheck,
  Users,
  X
} from 'lucide-react';
import CRMHeader from '../../../crm/shared/components/CRMHeader';
import reportApi from '../../services/reportApi';
import ReportDataTable from '../../components/ReportDataTable';
import ReportChartRenderer from '../../components/charts/ReportChartRenderer';
import ChartPropertiesDrawer from '../../components/charts/ChartPropertiesDrawer';

export const ReportBuilderPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [reportName, setReportName] = useState('');
  const [description, setDescription] = useState('');
  const [moduleType, setModuleType] = useState('all');
  const [dateField, setDateField] = useState('createdAt');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [ownerFilters, setOwnerFilters] = useState([]);
  const [groupFilters, setGroupFilters] = useState([]);
  const [columnSelectionMode, setColumnSelectionMode] = useState('all');
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [visibilityType, setVisibilityType] = useState('private');
  const [sharedUserIds, setSharedUserIds] = useState([]);
  const [sharedGroupIds, setSharedGroupIds] = useState([]);

  const [chartEnabled, setChartEnabled] = useState(false);
  const [chartConfig, setChartConfig] = useState({
    chartType: 'column',
    title: '',
    xField: '',
    yField: null,
    groupField: null,
    aggregation: 'count',
    sectionModule: 'accounts',
    showValues: false,
    showLegend: true,
    showReferenceLine: false,
    referenceLineValue: null
  });
  const [chartDrawerOpen, setChartDrawerOpen] = useState(false);
  const [chartPreviewResult, setChartPreviewResult] = useState(null);

  const [dateEnabled, setDateEnabled] = useState(true);
  const [filtersEnabled, setFiltersEnabled] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({ accounts: true, deals: true, quotations: true });
  const [ownerSearch, setOwnerSearch] = useState('');
  const [groupSearch, setGroupSearch] = useState('');

  const [availableCols, setAvailableCols] = useState([]);
  const [owners, setOwners] = useState([]);
  const [groups, setGroups] = useState([]);
  const [colSearch, setColSearch] = useState('');
  const [dragPayload, setDragPayload] = useState(null); // { source: 'available' | 'selected', key, index }

  const [previewData, setPreviewData] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewPage, setPreviewPage] = useState(1);
  const [previewPageSize, setPreviewPageSize] = useState(25);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([reportApi.getOwners(), reportApi.getGroups()]).then(([o, g]) => {
      setOwners(o);
      setGroups(g);
    });
  }, []);

  useEffect(() => {
    reportApi.getColumns(moduleType).then(setAvailableCols);
  }, [moduleType]);

  useEffect(() => {
    if (!isEdit) return;
    reportApi.getAdmin(id).then((r) => {
      if (!r) return;
      setReportName(r.reportName || '');
      setDescription(r.description || '');
      setModuleType(r.moduleType || 'accounts');
      setDateField(r.dateField || 'createdAt');
      setStartDate(r.startDate || '');
      setEndDate(r.endDate || '');
      setOwnerFilters(r.ownerFilters || []);
      setGroupFilters(r.groupFilters || []);
      setColumnSelectionMode(r.columnSelectionMode || 'all');
      setSelectedColumns(r.selectedColumns || []);
      setVisibilityType(r.visibilityType || 'private');
      setSharedUserIds(r.sharedUserIds || []);
      setSharedGroupIds(r.sharedGroupIds || []);
      setChartEnabled(Boolean(r.chartEnabled));
      if (r.chartConfig) setChartConfig(r.chartConfig);
    });
  }, [id, isEdit]);

  const dateFields = useMemo(() => availableCols.filter((c) => c.isDateField), [availableCols]);
  const colMap = useMemo(() => Object.fromEntries(availableCols.map((c) => [c.key, c])), [availableCols]);

  const filteredAvailableCols = useMemo(
    () =>
      availableCols.filter(
        (c) =>
          !selectedColumns.includes(c.key) &&
          c.label.toLowerCase().includes(colSearch.toLowerCase())
      ),
    [availableCols, selectedColumns, colSearch]
  );

  const filteredOwners = useMemo(
    () => owners.filter((o) => o.label.toLowerCase().includes(ownerSearch.toLowerCase())),
    [owners, ownerSearch]
  );

  const filteredGroups = useMemo(
    () => groups.filter((g) => g.label.toLowerCase().includes(groupSearch.toLowerCase())),
    [groups, groupSearch]
  );

  const toggleItem = (setList, val) => {
    setList((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const addColumnAt = (key, insertIdx = null) => {
    setSelectedColumns((prev) => {
      if (prev.includes(key)) return prev;
      if (insertIdx === null || insertIdx < 0 || insertIdx > prev.length) return [...prev, key];
      const next = [...prev];
      next.splice(insertIdx, 0, key);
      return next;
    });
  };

  const removeColumn = (key) => {
    setSelectedColumns((prev) => prev.filter((k) => k !== key));
  };

  const moveCol = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= selectedColumns.length) return;
    setSelectedColumns((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleDropOnSelected = (targetIdx = null) => {
    if (!dragPayload) return;
    if (dragPayload.source === 'available') {
      addColumnAt(dragPayload.key, targetIdx);
    } else if (dragPayload.source === 'selected' && targetIdx !== null && dragPayload.index !== targetIdx) {
      setSelectedColumns((prev) => {
        const next = [...prev];
        const [moved] = next.splice(dragPayload.index, 1);
        next.splice(targetIdx, 0, moved);
        return next;
      });
    }
    setDragPayload(null);
  };

  const runPreview = async (p = 1, ps = previewPageSize) => {
    try {
      setPreviewLoading(true);
      setError('');
      const data = await reportApi.preview({
        moduleType,
        dateField,
        startDate: startDate || null,
        endDate: endDate || null,
        columnSelectionMode,
        selectedColumns: columnSelectionMode === 'custom' ? selectedColumns : [],
        ownerFilters,
        groupFilters,
        page: p,
        pageSize: ps
      });
      setPreviewData(data);
      setPreviewPage(p);
      setPreviewPageSize(ps);
    } catch (e) {
      setError(e?.response?.data?.message || 'Preview failed.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!reportName.trim()) {
      setError('Report Name is required.');
      return;
    }
    if (columnSelectionMode === 'custom' && selectedColumns.length === 0) {
      setError('Select at least one column or choose All Columns.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      const payload = {
        reportName: reportName.trim(),
        description: description.trim() || null,
        moduleType,
        dateField,
        startDate: startDate || null,
        endDate: endDate || null,
        columnSelectionMode,
        selectedColumns: columnSelectionMode === 'custom' ? selectedColumns : [],
        ownerFilters,
        groupFilters,
        visibilityType,
        sharedUserIds: visibilityType === 'selected' ? sharedUserIds : [],
        sharedGroupIds: visibilityType === 'selected' ? sharedGroupIds : [],
        chartEnabled,
        chartConfig: chartEnabled ? chartConfig : null
      };
      if (isEdit) await reportApi.update(id, payload);
      else await reportApi.create(payload);
      navigate('/admin/reports');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save report.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex-1 min-w-0">
          <CRMHeader
            title={isEdit ? 'Edit Custom Report' : 'Create Custom Report'}
            subtitle="Configure module, dates, users, columns, and visibility."
            onBack={() => navigate('/admin/reports')}
          />
        </div>
        <button
          type="button"
          title="Configure Chart"
          aria-label="Configure Chart"
          onClick={() => setChartDrawerOpen((p) => !p)}
          className={`h-9 w-9 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
            chartEnabled || chartDrawerOpen
              ? 'bg-[#31747d] border-[#31747d] text-white'
              : 'bg-white border-gray-200 text-[#31747d] hover:bg-[#E9F0F0]'
          }`}
        >
          <PieChart size={16} />
        </button>
      </div>

      {chartDrawerOpen && (
        <div className="flex justify-end">
          <ChartPropertiesDrawer
            open={chartDrawerOpen}
            onClose={() => setChartDrawerOpen(false)}
            config={chartConfig}
            onChange={setChartConfig}
            columns={
              columnSelectionMode === 'custom' && selectedColumns.length > 0
                ? availableCols.filter((c) => selectedColumns.includes(c.key))
                : availableCols
            }
            moduleType={moduleType}
            onApplyPreview={async () => {
              setChartEnabled(true);
              if (!chartConfig.xField) return;
              const res = await reportApi.chartPreview({
                moduleType,
                dateField,
                startDate: startDate || null,
                endDate: endDate || null,
                ownerFilters,
                groupFilters,
                chartConfig
              });
              setChartPreviewResult(res || null);
            }}
            onRemoveChart={() => {
              setChartEnabled(false);
              setChartPreviewResult(null);
              setChartDrawerOpen(false);
            }}
          />
        </div>
      )}

      {chartEnabled && chartPreviewResult && (
        <div className="bg-white border border-gray-200 rounded-2xl p-4">
          <ReportChartRenderer chartResult={chartPreviewResult} />
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-7 shadow-xs space-y-6"
      >
        {/* 1. Basic Details */}
        <section className="space-y-3">
          <div className="border-l-4 border-[#31747d] pl-3">
            <h2 className="text-base font-bold text-gray-900">1. Basic Details</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Enter report name, source module, and optional description.
            </p>
          </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-gray-600 mb-1">Report Name *</label>
            <input
              type="text"
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              placeholder="Report Name *"
              className="w-full h-9 px-3 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:border-[#31747d]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-gray-600 mb-1">Source Module</label>
            <select
              value={moduleType}
              onChange={(e) => {
                setModuleType(e.target.value);
                setSelectedColumns([]);
              }}
              className="w-full h-9 px-3 border border-gray-200 rounded-lg text-[12px] bg-white focus:outline-none focus:border-[#31747d]"
            >
              <option value="all">All (Accounts, Deals &amp; Quotations)</option>
              <option value="accounts">Accounts / Leads</option>
              <option value="deals">Deals</option>
              <option value="quotations">Quotations</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-[11px] font-medium text-gray-600 mb-1">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            className="w-full p-2.5 border border-gray-200 rounded-lg text-[12px] resize-none focus:outline-none focus:border-[#31747d]"
          />
        </div>
      </section>

      {/* 2. Custom Dates (Full-width single row) */}
      <section className="border-t border-gray-100 pt-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="border-l-4 border-[#31747d] pl-3">
            <h2 className="text-base font-bold text-gray-900">2. Custom Dates</h2>
          </div>
          <button
            type="button"
            onClick={() => setDateEnabled((p) => !p)}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
              dateEnabled ? 'bg-[#31747d] text-white' : 'bg-gray-200 text-gray-600'
            }`}
          >
            {dateEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
        {dateEnabled ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Date Field</label>
              <select
                value={dateField}
                onChange={(e) => setDateField(e.target.value)}
                className="w-full h-9 px-3 border border-gray-200 rounded-lg text-[12px] bg-white focus:outline-none focus:border-[#31747d]"
              >
                {dateFields.map((df) => (
                  <option key={df.key} value={df.key}>{df.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-2.5 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:border-[#31747d]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-gray-500 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-9 px-2.5 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:border-[#31747d]"
              />
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-gray-400">
            Custom dates hidden. Default module date field will be used.
          </p>
        )}
      </section>

      {/* 3. Users & User Groups (ON/OFF Switch, Click-to-Multiselect without Checkboxes) */}
      <section className="border-t border-gray-100 pt-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="border-l-4 border-[#31747d] pl-3">
            <h2 className="text-base font-bold text-gray-900">3. Users &amp; User Groups</h2>
          </div>
          <button
            type="button"
            onClick={() => setFiltersEnabled((p) => !p)}
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
              filtersEnabled ? 'bg-[#31747d] text-white' : 'bg-gray-200 text-gray-600'
            }`}
          >
            {filtersEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {filtersEnabled ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-xl p-3 space-y-2">
              <div className="flex items-center gap-2">
                <UserCheck size={14} className="text-[#31747d]" />
                <span className="text-[12px] font-semibold text-gray-800">
                  Owners ({ownerFilters.length} selected)
                </span>
              </div>
              <input
                type="text"
                value={ownerSearch}
                onChange={(e) => setOwnerSearch(e.target.value)}
                placeholder="Search owners..."
                className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:border-[#31747d]"
              />
              <div className="max-h-36 overflow-y-auto space-y-1">
                {filteredOwners.map((o) => {
                  const selected = ownerFilters.includes(o.id);
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => toggleItem(setOwnerFilters, o.id)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#E9F0F0] text-[#31747d] font-semibold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-[#31747d]" />
                <span className="text-[12px] font-semibold text-gray-800">
                  User Groups ({groupFilters.length} selected)
                </span>
              </div>
              <input
                type="text"
                value={groupSearch}
                onChange={(e) => setGroupSearch(e.target.value)}
                placeholder="Search groups..."
                className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:border-[#31747d]"
              />
              <div className="max-h-36 overflow-y-auto space-y-1">
                {filteredGroups.map((g) => {
                  const selected = groupFilters.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleItem(setGroupFilters, g.id)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[12px] transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#E9F0F0] text-[#31747d] font-semibold'
                          : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {g.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-[11px] text-gray-400">
            Owner and User Group filters hidden. Default record-access rules apply.
          </p>
        )}
      </section>

      {/* 4. Column Mapping (Two-Panel Click-to-Add & Drag-and-Drop) */}
      <section className="border-t border-gray-100 pt-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="border-l-4 border-[#31747d] pl-3">
            <h2 className="text-base font-bold text-gray-900">4. Column Mapping</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setColumnSelectionMode('all')}
              className={`h-8 px-3 rounded-lg text-[12px] font-semibold cursor-pointer ${
                columnSelectionMode === 'all'
                  ? 'bg-[#31747d] text-white'
                  : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              All Columns
            </button>
            <button
              type="button"
              onClick={() => setColumnSelectionMode('custom')}
              className={`h-8 px-3 rounded-lg text-[12px] font-semibold cursor-pointer ${
                columnSelectionMode === 'custom'
                  ? 'bg-[#31747d] text-white'
                  : 'border border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              Custom Selection
            </button>
            {columnSelectionMode === 'custom' && selectedColumns.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedColumns([])}
                className="h-8 px-2.5 text-[11px] text-gray-500 hover:text-red-600 cursor-pointer"
              >
                Clear Selection
              </button>
            )}
          </div>
        </div>

        {columnSelectionMode === 'custom' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Available Columns (Click or Drag to Add, No Checkboxes) */}
            <div className="border border-gray-200 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-gray-800">
                  Available Columns ({filteredAvailableCols.length})
                </span>
                <span className="text-[10px] text-gray-400">Click or drag to add</span>
              </div>
              <input
                type="text"
                value={colSearch}
                onChange={(e) => setColSearch(e.target.value)}
                placeholder="Search columns..."
                className="w-full h-8 px-2.5 border border-gray-200 rounded-lg text-[12px] focus:outline-none focus:border-[#31747d]"
              />
              <div className="max-h-56 overflow-y-auto space-y-1">
                {moduleType === 'all' ? (
                  ['accounts', 'deals', 'quotations'].map((mod) => {
                    const modCols = filteredAvailableCols.filter((c) => c.module === mod);
                    const label = mod === 'accounts' ? 'ACCOUNTS / LEADS' : mod.toUpperCase();
                    const isOpen = expandedGroups[mod];
                    return (
                      <div key={mod} className="space-y-1">
                        <button
                          type="button"
                          onClick={() => setExpandedGroups((p) => ({ ...p, [mod]: !p[mod] }))}
                          className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-bold text-[#31747d] bg-[#F0F7F7] rounded cursor-pointer"
                        >
                          <span>{label} ({modCols.length})</span>
                          {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                        </button>
                        {isOpen &&
                          modCols.map((c) => (
                            <div
                              key={c.key}
                              draggable
                              onDragStart={() => setDragPayload({ source: 'available', key: c.key })}
                              onClick={() => addColumnAt(c.key)}
                              className="px-2.5 py-1.5 rounded-lg border border-transparent hover:border-[#31747d]/30 hover:bg-[#E9F0F0]/60 text-[12px] text-gray-800 cursor-pointer select-none"
                            >
                              {c.label}
                            </div>
                          ))}
                      </div>
                    );
                  })
                ) : (
                  filteredAvailableCols.map((c) => (
                    <div
                      key={c.key}
                      draggable
                      onDragStart={() => setDragPayload({ source: 'available', key: c.key })}
                      onClick={() => addColumnAt(c.key)}
                      className="px-2.5 py-1.5 rounded-lg border border-transparent hover:border-[#31747d]/30 hover:bg-[#E9F0F0]/60 text-[12px] text-gray-800 cursor-pointer select-none"
                    >
                      {c.label}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Selected Fields (Drop Target + Reorder) */}
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDropOnSelected(null)}
              className="border border-gray-200 rounded-xl p-3 space-y-2 bg-[#F8FAFC]/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-gray-800">
                  Selected Fields ({selectedColumns.length})
                </span>
                <span className="text-[10px] text-gray-400">Drag rows to reorder</span>
              </div>
              <div className="max-h-64 overflow-y-auto space-y-1.5">
                {selectedColumns.length === 0 ? (
                  <div className="p-6 text-center text-[11px] text-gray-400 border border-dashed border-gray-300 rounded-lg">
                    Click or drag columns here
                  </div>
                ) : (
                  selectedColumns.map((key, idx) => (
                    <div
                      key={key}
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation();
                        setDragPayload({ source: 'selected', key, index: idx });
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.stopPropagation();
                        handleDropOnSelected(idx);
                      }}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[12px]"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <GripVertical size={14} className="text-gray-400 cursor-grab shrink-0" />
                        <span className="truncate">{idx + 1}. {colMap[key]?.label || key}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" onClick={() => moveCol(idx, -1)} className="p-0.5 text-gray-500 hover:text-gray-900 cursor-pointer"><ArrowUp size={13} /></button>
                        <button type="button" onClick={() => moveCol(idx, 1)} className="p-0.5 text-gray-500 hover:text-gray-900 cursor-pointer"><ArrowDown size={13} /></button>
                        <button type="button" onClick={() => removeColumn(key)} className="p-0.5 text-red-500 hover:text-red-700 cursor-pointer"><X size={13} /></button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. Report Visibility (Click-to-Multiselect without Checkboxes) */}
      <section className="border-t border-gray-100 pt-5 space-y-3">
        <div className="border-l-4 border-[#31747d] pl-3">
          <h2 className="text-base font-bold text-gray-900">5. Report Visibility</h2>
        </div>
        <div className="flex flex-wrap lg:flex-nowrap items-center gap-6 text-[12px]">
          {[
            { val: 'private', label: 'Visible to Me Only' },
            { val: 'all', label: 'Visible to All Users' },
            { val: 'selected', label: 'Selected Users & Groups' }
          ].map((opt) => (
            <label key={opt.val} className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="radio" checked={visibilityType === opt.val} onChange={() => setVisibilityType(opt.val)} />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        {visibilityType === 'selected' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            <div className="border border-gray-200 rounded-xl p-2.5 max-h-40 overflow-y-auto space-y-1">
              <p className="text-[11px] font-semibold text-gray-500 px-1">Users ({sharedUserIds.length})</p>
              {owners.map((u) => {
                const selected = sharedUserIds.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => toggleItem(setSharedUserIds, u.id)}
                    className={`w-full text-left px-2.5 py-1 rounded-lg text-[12px] cursor-pointer ${
                      selected ? 'bg-[#E9F0F0] text-[#31747d] font-semibold' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {u.label}
                  </button>
                );
              })}
            </div>
            <div className="border border-gray-200 rounded-xl p-2.5 max-h-40 overflow-y-auto space-y-1">
              <p className="text-[11px] font-semibold text-gray-500 px-1">User Groups ({sharedGroupIds.length})</p>
              {groups.map((g) => {
                const selected = sharedGroupIds.includes(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleItem(setSharedGroupIds, g.id)}
                    className={`w-full text-left px-2.5 py-1 rounded-lg text-[12px] cursor-pointer ${
                      selected ? 'bg-[#E9F0F0] text-[#31747d] font-semibold' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {previewData && (
        <div className="space-y-4">
          <h2 className="text-[13px] font-bold text-[#31747d]">Report Preview</h2>
          {previewData.sections && previewData.sections.length > 0 ? (
            previewData.sections.map((sec) => (
              <div key={sec.title} className="space-y-2">
                <h3 className="text-[12px] font-bold text-gray-800">
                  {sec.title} ({sec.totalRecords})
                </h3>
                <ReportDataTable
                  columns={previewData.columns}
                  rows={sec.rows}
                  totalRecords={sec.totalRecords}
                  page={1}
                  pageSize={sec.totalRecords || 25}
                  loading={previewLoading}
                />
              </div>
            ))
          ) : (
            <ReportDataTable
              columns={previewData.columns}
              rows={previewData.rows}
              totalRecords={previewData.totalRecords}
              page={previewPage}
              pageSize={previewPageSize}
              loading={previewLoading}
              onPageChange={(p) => runPreview(p, previewPageSize)}
              onPageSizeChange={(ps) => runPreview(1, ps)}
            />
          )}
        </div>
      )}
        <div className="border-t border-gray-100 pt-5 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => navigate('/admin/reports')}
            className="h-9 px-4 rounded-lg border border-gray-200 text-gray-700 text-[12px] font-semibold hover:bg-gray-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => runPreview(1, previewPageSize)}
            className="h-9 px-4 rounded-lg border border-[#31747d] text-[#31747d] text-[12px] font-semibold hover:bg-[#E9F0F0] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Eye size={14} />
            <span>Preview</span>
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-9 px-4 rounded-lg bg-[#31747d] text-white text-[12px] font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save size={14} />
            <span>{saving ? 'Saving...' : 'Save Report'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReportBuilderPage;
