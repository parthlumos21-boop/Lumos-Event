import React from 'react';
import { FileSpreadsheet, FileText, Download, Settings2, Loader2, AlertCircle } from 'lucide-react';
import SearchableSelect from '../common/SearchableSelect';

const DATE_FORMAT_OPTIONS = [
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (30/11/2026)' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2026-11-30)' },
  { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (11/30/2026)' }
];

export const ExportConfigurationCard = ({
  config,
  appliedFilters,
  matchingCount,
  selectedCount,
  exporting,
  error,
  onUpdateConfig,
  onGenerate
}) => {
  const start = appliedFilters.eventDateFrom || appliedFilters.from;
  const end = appliedFilters.eventDateTo || appliedFilters.to;
  const dateRangeLabel =
    start && end
      ? `${start} to ${end}`
      : start
      ? `From ${start}`
      : end
      ? `Up to ${end}`
      : 'All Dates';

  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-4 shadow-xs">
      <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-3.5">
        <div className="w-7 h-7 rounded-lg bg-[#31747d]/10 text-[#31747d] flex items-center justify-center shrink-0">
          <Settings2 size={14} />
        </div>
        <h2 className="text-sm font-bold text-gray-900">
          Step 3 — Export Configuration
        </h2>
      </div>

      {error && (
        <div className="mb-3.5 p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex items-center gap-2">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Format & Options */}
        <div className="lg:col-span-8 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onUpdateConfig('format', 'xlsx')}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                config.format === 'xlsx'
                  ? 'border-[#31747d] bg-[#31747d]/5 ring-1 ring-[#31747d]'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <FileSpreadsheet size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">Excel (.xlsx)</p>
                <p className="text-[10.5px] text-gray-500">Auto-fit formatted workbook</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onUpdateConfig('format', 'pdf')}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                config.format === 'pdf'
                  ? 'border-[#31747d] bg-[#31747d]/5 ring-1 ring-[#31747d]'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <FileText size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">PDF (.pdf)</p>
                <p className="text-[10.5px] text-gray-500">Print-ready A4 landscape</p>
              </div>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Report Name
              </label>
              <input
                type="text"
                value={config.reportName}
                onChange={(e) => onUpdateConfig('reportName', e.target.value)}
                placeholder="Lumos Guest Report"
                className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                Date Format
              </label>
              <SearchableSelect
                options={DATE_FORMAT_OPTIONS}
                value={config.dateFormat}
                onChange={(val) => onUpdateConfig('dateFormat', val || 'DD/MM/YYYY')}
                placeholder="Select date format"
                searchPlaceholder="Search format..."
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-0.5">
            <label className="inline-flex items-center gap-2 text-xs text-gray-700 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={config.includeHeaders}
                onChange={(e) => onUpdateConfig('includeHeaders', e.target.checked)}
                className="w-3.5 h-3.5 accent-[#31747d] rounded cursor-pointer"
              />
              <span>Include Column Headers</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs text-gray-700 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={config.includeGeneratedDate}
                onChange={(e) => onUpdateConfig('includeGeneratedDate', e.target.checked)}
                className="w-3.5 h-3.5 accent-[#31747d] rounded cursor-pointer"
              />
              <span>Include Report Generation Date</span>
            </label>
          </div>
        </div>

        {/* Right: Compact Report Summary + Generate Action */}
        <div className="lg:col-span-4 bg-gray-50/80 border border-gray-200 rounded-xl p-3.5 flex flex-col justify-between gap-3">
          <div className="space-y-1.5 text-xs">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-400">
              Report Summary
            </p>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500">Event Date</span>
              <span className="font-semibold text-gray-900 text-right">{dateRangeLabel}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500">Matching Records</span>
              <span className="font-bold text-[#31747d]">{matchingCount ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500">Selected Columns</span>
              <span className="font-bold text-gray-900">{selectedCount}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500">Format</span>
              <span className="font-semibold text-gray-900 uppercase">
                {config.format === 'pdf' ? 'PDF (.pdf)' : 'Excel (.xlsx)'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onGenerate}
            disabled={exporting || selectedCount === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-[#31747d] text-white text-xs font-bold hover:bg-[#275e65] transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exporting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Download size={14} />
                <span>Generate Report</span>
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
};

export default ExportConfigurationCard;
