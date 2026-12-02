import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { formatQuotationCurrency, formatQuotationDateDMY } from '../../utils/quotationFormatting';
import QuotationStatusBadge from '../QuotationStatusBadge';

export const RevisionHistoryTable = ({
  revisions = [],
  currency = 'INR',
  busyId = '',
  onApprove,
  onReject
}) => {
  if (revisions.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-xs text-gray-400 italic">
        No revision history found for this quotation.
      </div>
    );
  }

  // Dynamically derive all revision amount columns (R0, R1, R2, R3, R4+...) without hardcoding a cap
  const revCodes = Array.from(new Set(revisions.map((r) => r.revisionCode).filter(Boolean)));

  const parseCodeNo = (code) => {
    const m = /^R(\d+)$/i.exec(String(code || '').trim());
    return m ? Number(m[1]) : 0;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
      {/* Mobile & Tablet Cards */}
      <div className="lg:hidden divide-y divide-gray-100">
        {revisions.map((row) => {
          const isOpen = row.status === 'Open' || row.status === 'Draft' || row.status === 'Sent';
          const busy = busyId === row.id;
          return (
            <div key={row.id} className="p-4 space-y-2 text-xs">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-[#31747d]">{row.revisionCode}</span>
                  <p className="font-mono text-[11px] text-gray-600">{row.quotationNumber}</p>
                </div>
                <QuotationStatusBadge status={row.status} />
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-gray-600">
                <span className="font-semibold text-gray-900">
                  {formatQuotationCurrency(row.amount, currency)}
                </span>
                <span>Owner: {row.ownerName || '-'}</span>
                <span>{formatQuotationDateDMY(row.quotationDate)}</span>
              </div>
              {isOpen && (onApprove || onReject) && (
                <div className="flex items-center gap-2 pt-1">
                  {onApprove && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onApprove(row)}
                      className="px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 size={12} />
                      <span>Approve</span>
                    </button>
                  )}
                  {onReject && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onReject(row)}
                      className="px-2.5 py-1 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <XCircle size={12} />
                      <span>Reject</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Table matching /admin/crm/accounts/my header color */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#31747d] border-b border-[#31747d] text-[11px] font-bold uppercase tracking-wider text-white">
              <th className="py-3 px-3 whitespace-nowrap">Revision</th>
              <th className="py-3 px-3 whitespace-nowrap">Quotation Number</th>
              <th className="py-3 px-3 whitespace-nowrap">Owner</th>
              <th className="py-3 px-3 whitespace-nowrap">Quotation Date</th>
              <th className="py-3 px-3 whitespace-nowrap">Company Name</th>
              <th className="py-3 px-3 whitespace-nowrap">Project Name</th>
              {revCodes.map((code) => (
                <th key={code} className="py-3 px-3 whitespace-nowrap">
                  {code} Amount
                </th>
              ))}
              <th className="py-3 px-3 whitespace-nowrap">Status</th>
              <th className="py-3 px-3 whitespace-nowrap text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {revisions.map((row) => {
              const rowRevNo = row.revisionNo ?? parseCodeNo(row.revisionCode);
              const isOpen = row.status === 'Open' || row.status === 'Draft' || row.status === 'Sent';
              const busy = busyId === row.id;
              return (
                <tr key={row.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="py-3 px-3 font-mono font-bold text-[#31747d] whitespace-nowrap">
                    {row.revisionCode}
                  </td>
                  <td className="py-3 px-3 font-mono text-gray-800 whitespace-nowrap">
                    {row.quotationNumber}
                  </td>
                  <td className="py-3 px-3 text-gray-700 whitespace-nowrap">
                    {row.ownerName || '-'}
                  </td>
                  <td className="py-3 px-3 font-mono text-gray-600 whitespace-nowrap">
                    {formatQuotationDateDMY(row.quotationDate)}
                  </td>
                  <td className="py-3 px-3 font-medium text-gray-900">
                    {row.companyName || '-'}
                  </td>
                  <td className="py-3 px-3 text-gray-700">
                    {row.projectName || '-'}
                  </td>
                  {revCodes.map((code) => {
                    const colRevNo = parseCodeNo(code);
                    if (colRevNo > rowRevNo) {
                      return (
                        <td key={code} className="py-3 px-3.5 text-gray-400 whitespace-nowrap">
                          -
                        </td>
                      );
                    }
                    const isCurrentRowCode = colRevNo === rowRevNo;
                    const val = isCurrentRowCode ? row.amount : row.revisionAmounts?.[code];
                    const hasVal = val !== undefined && val !== null;
                    return (
                      <td
                        key={code}
                        className={`py-3 px-3.5 whitespace-nowrap ${
                          isCurrentRowCode ? 'font-bold text-gray-900' : 'text-gray-600'
                        }`}
                      >
                        {hasVal ? formatQuotationCurrency(val, currency) : '-'}
                      </td>
                    );
                  })}
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    <QuotationStatusBadge status={row.status} />
                  </td>
                  <td className="py-3 px-3.5 text-right whitespace-nowrap">
                    {isOpen && (onApprove || onReject) ? (
                      <div className="inline-flex items-center gap-1.5">
                        {onApprove && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onApprove(row)}
                            title="Approve Revision"
                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
                          >
                            <CheckCircle2 size={13} />
                          </button>
                        )}
                        {onReject && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onReject(row)}
                            title="Reject Revision"
                            className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 cursor-pointer disabled:opacity-50"
                          >
                            <XCircle size={13} />
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RevisionHistoryTable;
