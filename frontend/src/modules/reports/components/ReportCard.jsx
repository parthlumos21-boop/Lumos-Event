import React from 'react';
import {
  AlignLeft,
  Clock,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  Globe,
  Lock,
  Pencil,
  Trash2,
  User,
  Users
} from 'lucide-react';

function formatFieldList(report) {
  if (report.columnSelectionMode !== 'custom' || !report.selectedColumns?.length) {
    return report.moduleType === 'all' ? 'All CRM Information' : 'All Module Columns';
  }
  return report.selectedColumns
    .map((k) => {
      const raw = k.includes('.') ? k.split('.', 2)[1] : k;
      return raw
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (s) => s.toUpperCase())
        .trim();
    })
    .join(', ');
}

export const ReportCard = ({
  report,
  isAdmin = false,
  onView,
  onEdit,
  onDownloadPdf,
  onExportExcel,
  onDelete
}) => (
  <article className="bg-white border border-[#E1E7EB] rounded-xl shadow-2xs p-4 space-y-3">
    {/* Card Header with Title + Module Badge (Left) & Actions (Right) */}
    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-100">
      <div className="flex items-center gap-2 min-w-0">
        <h3 className="text-[14px] font-bold text-gray-900 truncate">{report.reportName}</h3>
        <span className="px-2 py-0.5 rounded-md bg-[#E9F0F0] text-[#31747d] text-[11px] font-semibold capitalize shrink-0">
          {report.moduleType === 'all' ? 'All' : report.moduleType}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        <button
          type="button"
          title="View"
          aria-label="View"
          onClick={onView}
          className="p-1.5 rounded-lg border border-gray-200 text-[#31747d] hover:bg-[#E9F0F0] cursor-pointer"
        >
          <Eye size={14} />
        </button>
        {isAdmin && (
          <button
            type="button"
            title="Edit"
            aria-label="Edit"
            onClick={onEdit}
            className="p-1.5 rounded-lg border border-gray-200 text-gray-800 hover:bg-gray-100 cursor-pointer"
          >
            <Pencil size={14} />
          </button>
        )}
        <button
          type="button"
          title="Download PDF"
          aria-label="Download PDF"
          onClick={onDownloadPdf}
          className="p-1.5 rounded-lg border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
        >
          <Download size={14} />
        </button>
        <button
          type="button"
          title="Export Excel"
          aria-label="Export Excel"
          onClick={onExportExcel}
          className="p-1.5 rounded-lg border border-gray-200 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
        >
          <FileSpreadsheet size={14} />
        </button>
        {isAdmin && (
          <button
            type="button"
            title="Delete"
            aria-label="Delete"
            onClick={onDelete}
            className="p-1.5 rounded-lg border border-gray-200 text-red-600 hover:bg-red-50 cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>

    {/* Two-Column Information */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12px]">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold text-gray-500 flex items-center gap-1.5">
          <FileText size={12} className="text-[#31747d]" />
          <span>Report Information</span>
        </p>
        <p className="text-gray-800 leading-relaxed line-clamp-2">{formatFieldList(report)}</p>
      </div>

      <div className="space-y-1.5">
        <p className="text-[12px] text-gray-700 flex items-start gap-1.5">
          <AlignLeft size={12} className="text-[#31747d] shrink-0 mt-0.5" />
          <span className="truncate">
            <strong className="font-semibold text-gray-600">Description:</strong>{' '}
            {report.description || 'Custom CRM Report'}
          </span>
        </p>

        <p className="text-[11px] text-gray-600 flex items-center gap-1.5 capitalize">
          {report.visibilityType === 'all' ? (
            <Globe size={11} className="text-[#31747d] shrink-0" />
          ) : report.visibilityType === 'selected' ? (
            <Users size={11} className="text-[#31747d] shrink-0" />
          ) : (
            <Lock size={11} className="text-[#31747d] shrink-0" />
          )}
          <span>Visibility: {report.visibilityType}</span>
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
          <span className="inline-flex items-center gap-1">
            <User size={11} />
            <span>Created By: {report.createdByName || '-'}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={11} />
            <span>
              Last Updated:{' '}
              {new Date(report.updatedAt).toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            </span>
          </span>
        </div>
      </div>
    </div>
  </article>
);

export default ReportCard;
