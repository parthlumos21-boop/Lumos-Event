import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, Download, FileSpreadsheet, Settings } from 'lucide-react';
import reportApi from '../services/reportApi';
import ReportDataTable from './ReportDataTable';
import ReportChartRenderer from './charts/ReportChartRenderer';
import ChartPropertiesDrawer from './charts/ChartPropertiesDrawer';

export const ViewReportPage = ({ isAdmin = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [data, setData] = useState({ columns: [], rows: [], totalRecords: 0, page: 1, pageSize: 25 });
  const [chartResult, setChartResult] = useState(null);
  const [viewMode, setViewMode] = useState('both'); // chart | table | both
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chartConfig, setChartConfig] = useState(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sectionPages, setSectionPages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const run = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await reportApi.runReport(id, isAdmin, page, pageSize);
      setReport(res?.report || null);
      setData(res?.data || { columns: [], rows: [], totalRecords: 0, page, pageSize });
      if (res?.report?.chartEnabled && res?.report?.chartConfig) {
        setChartConfig(res.report.chartConfig);
        const cRes = await reportApi.getChart(id, isAdmin);
        setChartResult(cRes || null);
      } else {
        setChartResult(null);
      }
    } catch (e) {
      setError(e?.response?.data?.message || 'Unable to load report.');
    } finally {
      setLoading(false);
    }
  }, [id, isAdmin, page, pageSize]);

  useEffect(() => {
    run();
  }, [run]);

  const handleApplyChartPreview = async () => {
    if (!report || !chartConfig) return;
    if (isAdmin) {
      const cRes = await reportApi.chartPreview({
        moduleType: report.moduleType,
        dateField: report.dateField,
        startDate: report.startDate,
        endDate: report.endDate,
        ownerFilters: report.ownerFilters,
        groupFilters: report.groupFilters,
        chartConfig
      });
      setChartResult(cRes || null);
    }
  };

  const getSecState = (title) => sectionPages[title] || { page: 1, pageSize: 10 };
  const setSecPage = (title, p) =>
    setSectionPages((prev) => ({ ...prev, [title]: { ...getSecState(title), page: p } }));
  const setSecSize = (title, ps) =>
    setSectionPages((prev) => ({ ...prev, [title]: { page: 1, pageSize: ps } }));

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(isAdmin ? '/admin/reports' : '/user/reports/shared')}
            className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 cursor-pointer"
          >
            <ArrowLeft size={15} />
          </button>
          <div>
            <h1 className="text-[16px] font-bold text-gray-900">{report?.reportName || 'Report'}</h1>
            <p className="text-[11px] text-gray-500 capitalize">
              {report?.moduleType || '-'} • {report?.description || 'Custom Report'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {chartResult && (
            <div className="inline-flex rounded-lg border border-gray-200 p-0.5 bg-gray-50 text-[12px]">
              {[
                { key: 'chart', label: 'Chart' },
                { key: 'table', label: 'Table' },
                { key: 'both', label: 'Chart + Table' }
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setViewMode(m.key)}
                  className={`px-2.5 py-1 rounded-md cursor-pointer ${
                    viewMode === m.key
                      ? 'bg-[#31747d] text-white font-semibold'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate(`/admin/reports/${id}/edit`)}
              className="h-8 px-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[12px] font-semibold text-gray-800 cursor-pointer"
            >
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={() => reportApi.exportReport(id, isAdmin, 'pdf', report?.reportName || 'Report')}
            className="h-8 px-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[12px] font-semibold text-gray-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={14} className="text-red-600" />
            <span>PDF</span>
          </button>
          <button
            type="button"
            onClick={() => reportApi.exportReport(id, isAdmin, 'excel', report?.reportName || 'Report')}
            className="h-8 px-3 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-[12px] font-semibold text-gray-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet size={14} className="text-emerald-700" />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}

      {/* Single Primary White Container */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs divide-y divide-gray-100">
        {chartResult && (viewMode === 'chart' || viewMode === 'both') && (
          <div className="p-4 space-y-2 relative">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 size={15} className="text-[#31747d]" />
                <h2 className="text-[13px] font-bold text-gray-900">
                  {chartResult.config?.title || 'Chart Visualization'}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[12px] text-gray-600">
                  Total Records: <strong className="text-gray-900">{data.totalRecords ?? 0}</strong>
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    title="Chart Properties"
                    onClick={() => setDrawerOpen((p) => !p)}
                    className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-[#31747d] cursor-pointer"
                  >
                    <Settings size={14} />
                  </button>
                )}
              </div>
            </div>

            {isAdmin && chartConfig && drawerOpen && (
              <ChartPropertiesDrawer
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                config={chartConfig}
                onChange={setChartConfig}
                columns={data.columns}
                moduleType={report?.moduleType}
                onApplyPreview={handleApplyChartPreview}
              />
            )}

            <ReportChartRenderer chartResult={chartResult} />
          </div>
        )}

        {(viewMode === 'table' || viewMode === 'both' || !chartResult) && (
          data.sections && data.sections.length > 0 ? (
            data.sections.map((sec) => {
              const st = getSecState(sec.title);
              const startIdx = (st.page - 1) * st.pageSize;
              const pagedRows = sec.rows.slice(startIdx, startIdx + st.pageSize);
              return (
                <div key={sec.title} className="p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[13px] font-bold text-[#31747d]">
                      {sec.title} ({sec.totalRecords})
                    </h2>
                  </div>
                  <ReportDataTable
                    columns={data.columns}
                    rows={pagedRows}
                    totalRecords={sec.totalRecords}
                    page={st.page}
                    pageSize={st.pageSize}
                    loading={loading}
                    onPageChange={(p) => setSecPage(sec.title, p)}
                    onPageSizeChange={(ps) => setSecSize(sec.title, ps)}
                  />
                </div>
              );
            })
          ) : (
            <div className="p-4">
              <ReportDataTable
                columns={data.columns}
                rows={data.rows}
                totalRecords={data.totalRecords}
                page={page}
                pageSize={pageSize}
                loading={loading}
                onPageChange={setPage}
                onPageSizeChange={(sz) => {
                  setPageSize(sz);
                  setPage(1);
                }}
              />
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default ViewReportPage;
