import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Download, X, XCircle } from 'lucide-react';
import { formatCRMDate } from '../../constants/crmOptions';

const STATUS_BADGE = {
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  SUPERSEDED: 'bg-gray-100 text-gray-500 border-gray-200',
  Open: 'bg-sky-50 text-sky-700 border-sky-200'
};

export const QuotationRevisionHistory = ({
  isOpen,
  onClose,
  revisions = [],
  currency = 'INR',
  loading = false,
  error = '',
  canApprove = true,
  onApprove,
  onReject,
  onDownloadPdf
}) => {
  const [page, setPage] = useState(1);
  const pageSize = 8;

  if (!isOpen) return null;

  const totalPages = Math.max(1, Math.ceil(revisions.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = revisions.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl border border-[#E5E9EF] overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-5 py-3.5 border-b border-[#E5E9EF] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-[#202938]">Revision History</h3>
            <p className="text-xs text-[#70798B]">
              Complete progressive revision lifecycle ({revisions.length} total)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#70798B] hover:bg-[#F7F8FA] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {error && (
            <div className="mb-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-8 text-center text-xs text-[#70798B]">Loading revision history...</p>
          ) : revisions.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#70798B] italic">No revisions saved yet.</p>
          ) : (
            <div className="overflow-x-auto border border-[#E5E9EF] rounded-xl">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F7F8FA] border-b border-[#E5E9EF] text-[11px] font-bold uppercase tracking-wider text-[#70798B]">
                    <th className="py-2.5 px-3">Revision</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Owner</th>
                    <th className="py-2.5 px-3">Created By</th>
                    <th className="py-2.5 px-3">Created Date</th>
                    <th className="py-2.5 px-3">Reason</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E9EF]">
                  {visible.map((rev) => {
                    const badge = STATUS_BADGE[rev.status] || STATUS_BADGE.Open;
                    const isOpenStatus = rev.status === 'Open' || rev.status === 'Draft';
                    return (
                      <tr key={rev.id || rev.revisionCode} className="hover:bg-[#F7F8FA]/70">
                        <td className="py-2.5 px-3 font-mono font-bold text-[#347F88] whitespace-nowrap">
                          <div>{rev.revisionCode}</div>
                          <div className="text-[10px] font-normal text-[#70798B]">{rev.quotationNumber}</div>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-[#202938] whitespace-nowrap">
                          {currency} {Number(rev.totalAmount ?? 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${badge}`}>
                            {rev.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[#202938]">{rev.ownerName || '-'}</td>
                        <td className="py-2.5 px-3 text-[#70798B]">{rev.createdByName || '-'}</td>
                        <td className="py-2.5 px-3 text-[#70798B] font-mono whitespace-nowrap">
                          {formatCRMDate(rev.createdAt)}
                        </td>
                        <td className="py-2.5 px-3 text-[#70798B] max-w-[180px] truncate">
                          {rev.revisionReason || '-'}
                        </td>
                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {canApprove && isOpenStatus && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onApprove?.(rev)}
                                  title="Approve Revision"
                                  className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                                >
                                  <CheckCircle2 size={14} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onReject?.(rev)}
                                  title="Reject Revision"
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                                >
                                  <XCircle size={14} />
                                </button>
                              </>
                            )}
                            {onDownloadPdf && (
                              <button
                                type="button"
                                onClick={() => onDownloadPdf(rev)}
                                title="Download PDF"
                                className="p-1.5 rounded-lg text-[#347F88] hover:bg-[#347F88]/10 cursor-pointer"
                              >
                                <Download size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {revisions.length > pageSize && (
          <div className="px-5 py-3 border-t border-[#E5E9EF] flex items-center justify-between text-xs text-[#70798B]">
            <span>
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="p-1.5 rounded border border-[#E5E9EF] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="p-1.5 rounded border border-[#E5E9EF] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuotationRevisionHistory;
