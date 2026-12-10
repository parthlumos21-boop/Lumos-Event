import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Plus } from 'lucide-react';
import reportApi from '../../services/reportApi';
import ReportCategorySidebar from '../../components/ReportCategorySidebar';
import ReportCard from '../../components/ReportCard';

function filterByCategory(items, category) {
  if (category === 'all') return items;
  if (category === 'customers') return items.filter((r) => r.moduleType === 'accounts' || r.moduleType === 'all');
  return items.filter((r) => r.moduleType === category || r.moduleType === 'all');
}

export const CustomReports = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      setItems(await reportApi.listAdmin());
    } catch (e) {
      setError(e?.response?.data?.message || 'Failed to load custom reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(
    () => ({
      all: items.length,
      accounts: filterByCategory(items, 'accounts').length,
      customers: filterByCategory(items, 'customers').length,
      deals: filterByCategory(items, 'deals').length,
      quotations: filterByCategory(items, 'quotations').length
    }),
    [items]
  );

  const visibleItems = useMemo(() => filterByCategory(items, category), [items, category]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete report "${name}"?`)) return;
    await reportApi.remove(id);
    load();
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white border border-[#E1E7EB] rounded-2xl shadow-2xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#E9F0F0] text-[#31747d] flex items-center justify-center">
            <FileText size={16} />
          </span>
          <div>
            <h1 className="text-[16px] font-bold text-gray-900">Custom Reports</h1>
            <p className="text-[12px] text-gray-500">Create, schedule, share, and export CRM reports</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin/reports/create')}
          className="h-9 px-3.5 rounded-lg bg-[#31747d] text-white text-[13px] font-semibold hover:bg-[#275e65] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={15} />
          <span>Create Report</span>
        </button>
      </div>

      {/* All Reports Navigation Tab */}
      <div className="border-b border-[#E1E7EB] flex items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className="px-4 py-2 rounded-t-lg bg-[#31747d] text-white text-[12px] font-semibold cursor-pointer"
        >
          All Reports
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>
      )}

      <div className="flex flex-col lg:flex-row gap-4">
        <ReportCategorySidebar activeCategory={category} onSelect={setCategory} counts={counts} />

        <div className="flex-1 min-w-0 space-y-3">
          {loading ? (
            <div className="bg-white border border-[#E1E7EB] rounded-xl p-8 text-center text-xs text-gray-400">
              Loading reports...
            </div>
          ) : visibleItems.length === 0 ? (
            <div className="bg-white border border-[#E1E7EB] rounded-xl p-8 text-center text-xs text-gray-400">
              No reports found in this category.
            </div>
          ) : (
            visibleItems.map((r) => (
              <ReportCard
                key={r.id}
                report={r}
                isAdmin
                onView={() => navigate(`/admin/reports/${r.id}/view`)}
                onEdit={() => navigate(`/admin/reports/${r.id}/edit`)}
                onDownloadPdf={() => reportApi.exportReport(r.id, true, 'pdf', r.reportName)}
                onExportExcel={() => reportApi.exportReport(r.id, true, 'excel', r.reportName)}
                onDelete={() => handleDelete(r.id, r.reportName)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomReports;
