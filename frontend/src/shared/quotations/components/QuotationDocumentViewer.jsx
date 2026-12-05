import React, { useState } from 'react';
import { ArrowLeft, Check, Printer, Trash2, X } from 'lucide-react';
import { formatCRMDate } from '../../../modules/crm/shared/constants/crmOptions';
import { formatQuotationCurrency } from '../../../features/quotations/utils/quotationFormatting';
import QuotationStatusBadge from '../../../features/quotations/components/QuotationStatusBadge';
import amountToWords from '../utils/numberToWords';

const FieldRow = ({ label, value }) => (
  <div className="flex items-start justify-between gap-3 py-1.5 border-b border-[#E1E7EF]/60 last:border-b-0 text-xs">
    <span className="text-gray-500 font-medium shrink-0">{label}</span>
    <span className="text-gray-900 font-semibold text-right break-words">{value || '-'}</span>
  </div>
);

export const QuotationDocumentViewer = ({
  quotation,
  isAdmin = false,
  busyAction = '',
  onBack,
  onApprove,
  onDelete,
  onDownloadPdf
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!quotation) return null;

  const meta = quotation.metadata || {};
  const status = quotation.status || quotation.quotationStatus || 'Open';
  const isApproved = status.toLowerCase() === 'approved';
  const currency = quotation.currency || 'INR';

  const lineItems =
    Array.isArray(quotation.lineItems) && quotation.lineItems.length > 0
      ? quotation.lineItems
      : [];

  const revisions = Array.isArray(quotation.revisions) ? quotation.revisions : [];

  const customerName = quotation.customerName || meta.customerName || '-';
  const contactPerson = quotation.contactPerson || meta.contactPerson || '-';
  const contactEmail = quotation.contactEmail || meta.contactEmail || meta.email || '-';
  const clientAddress = quotation.clientAddress || meta.clientAddress || meta.address || '-';
  const accountNumber = quotation.accountNumber || meta.accountNumber || '-';

  const accountOwner = quotation.accountOwner || meta.accountOwner || '-';
  const quotationDate = formatCRMDate(quotation.quotationDate || quotation.createdAt);
  const validUntil = formatCRMDate(quotation.validUntil);
  const projectName = quotation.projectName || meta.projectName || '-';
  const customerRefNo = quotation.customerRefNo || meta.customerRefNo || '-';
  const customerRefDate = quotation.customerRefDate
    ? formatCRMDate(quotation.customerRefDate)
    : meta.customerRefDate
      ? formatCRMDate(meta.customerRefDate)
      : '-';

  const deliveryTerms = quotation.deliveryTerms || meta.deliveryTerms || '-';
  const paymentTerms = quotation.paymentTerms || meta.paymentTerms || '-';
  const warrantyTerms = quotation.warrantyTerms || meta.warrantyTerms || '-';
  const notes = quotation.notes || meta.notes || '-';
  const rejectionReason = quotation.rejectionReason || meta.rejectionReason || '';

  return (
    <div className="space-y-4">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#31747d] hover:underline cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Quotations</span>
        </button>
        <QuotationStatusBadge status={status} />
      </div>

      {/* Quotation Details Heading */}
      <div>
        <h1 className="text-lg font-extrabold tracking-tight text-gray-900">QUOTATION DETAILS</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          View and manage quotation information, items and revisions.
        </p>
      </div>

      {/* Quotation Action Row */}
      <div className="flex items-center gap-2 print:hidden">
        <div
          title={quotation.quotationNumber}
          className="flex-1 min-w-0 h-10 px-4 rounded-xl bg-[#31747d] text-white font-mono text-xs sm:text-sm font-bold flex items-center justify-between gap-2 shadow-xs"
        >
          <span className="truncate">{quotation.quotationNumber}</span>
          <span className="text-[11px] font-sans font-semibold bg-white/15 px-2 py-0.5 rounded-md shrink-0">
            {quotation.revisionCode || 'R0'}
          </span>
        </div>

        <button
          type="button"
          disabled={isApproved || !!busyAction}
          onClick={onApprove}
          title={isApproved ? 'Already Approved' : 'Approve Quotation'}
          className="w-10 h-10 shrink-0 rounded-xl bg-[#31747d] hover:bg-[#275e65] disabled:opacity-40 text-white flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed shadow-xs"
        >
          <Check size={16} />
        </button>

        {isAdmin && (
          <button
            type="button"
            disabled={isApproved || !!busyAction}
            onClick={() => setConfirmDelete(true)}
            title={isApproved ? 'Approved quotations cannot be deleted' : 'Delete Quotation'}
            className="w-10 h-10 shrink-0 rounded-xl bg-white border border-[#E1E7EF] hover:border-rose-300 hover:text-rose-600 disabled:opacity-40 text-gray-700 flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 size={16} />
          </button>
        )}

        <button
          type="button"
          disabled={!!busyAction}
          onClick={onDownloadPdf}
          title="Download / Print PDF"
          className="w-10 h-10 shrink-0 rounded-xl bg-white border border-[#E1E7EF] hover:bg-gray-50 disabled:opacity-40 text-gray-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Printer size={16} />
        </button>

        <button
          type="button"
          onClick={onBack}
          title="Close"
          className="w-10 h-10 shrink-0 rounded-xl bg-white border border-[#E1E7EF] hover:bg-gray-50 text-gray-700 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Delete Confirmation Bar (Admin Only) */}
      {isAdmin && confirmDelete && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs print:hidden">
          <span className="text-rose-800 font-semibold">
            Delete quotation {quotation.quotationNumber}? This action cannot be undone.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-700 font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busyAction === 'delete'}
              onClick={() => {
                setConfirmDelete(false);
                onDelete?.();
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold disabled:opacity-50 cursor-pointer"
            >
              {busyAction === 'delete' ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      )}

      {/* Customer Details & Sales / Project Info (2 equal cards, NO GSTIN) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-[#E1E7EF] rounded-2xl p-4 shadow-2xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#31747d] mb-2">
            Customer Details
          </h2>
          <FieldRow label="Customer Name" value={customerName} />
          <FieldRow label="Contact Person" value={contactPerson} />
          <FieldRow label="Email" value={contactEmail} />
          <FieldRow label="Address" value={clientAddress} />
          <FieldRow label="Account Number" value={accountNumber} />
        </div>

        <div className="bg-white border border-[#E1E7EF] rounded-2xl p-4 shadow-2xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#31747d] mb-2">
            Sales &amp; Project Information
          </h2>
          <FieldRow label="Account Owner" value={accountOwner} />
          <FieldRow label="Quotation Date" value={quotationDate} />
          <FieldRow label="Valid Until" value={validUntil} />
          <FieldRow label="Project Name" value={projectName} />
          <FieldRow label="Customer Ref No" value={customerRefNo} />
          <FieldRow label="Customer Ref Date" value={customerRefDate} />
          <FieldRow label="Currency" value={currency} />
        </div>
      </div>

      {/* Quotation Line Items */}
      <div className="bg-white border border-[#E1E7EF] rounded-2xl overflow-hidden shadow-2xs">
        <div className="px-4 py-3 border-b border-[#E1E7EF] flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#31747d]">
            Quotation Line Items
          </h2>
          <span className="text-[11px] text-gray-500 font-medium">
            {lineItems.length} item{lineItems.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-[#31747d] text-white text-[11px] uppercase tracking-wider">
                <th className="px-3 py-2.5 w-12 font-semibold">SR</th>
                <th className="px-3 py-2.5 font-semibold">DESCRIPTION</th>
                <th className="px-3 py-2.5 text-right font-semibold w-20">QTY</th>
                <th className="px-3 py-2.5 font-semibold w-24">UNIT</th>
                <th className="px-3 py-2.5 text-right font-semibold w-28">RATE</th>
                <th className="px-3 py-2.5 text-right font-semibold w-32">AMOUNT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E7EF]">
              {lineItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-gray-400">
                    No line items recorded for this quotation.
                  </td>
                </tr>
              ) : (
                lineItems.map((item, idx) => {
                  const qty = Number(item.quantity || 0);
                  const rate = Number(item.unitPrice || 0);
                  const discount = Number(item.discount || 0);
                  const lineAmount = Math.max(0, qty * rate - discount);
                  return (
                    <tr key={`${idx}-${item.description || 'item'}`} className="hover:bg-gray-50/70">
                      <td className="px-3 py-2.5 text-gray-500 font-mono">{idx + 1}</td>
                      <td className="px-3 py-2.5 text-gray-800">
                        <div className="font-semibold">{item.productName || item.description || '-'}</div>
                        {item.productName && item.description && item.productName !== item.description && (
                          <div className="text-[11px] text-gray-500 mt-0.5">{item.description}</div>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-gray-800">{qty}</td>
                      <td className="px-3 py-2.5 text-gray-600">{item.unit || 'Nos'}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-gray-800">
                        {formatQuotationCurrency(rate, currency)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold text-gray-900">
                        {formatQuotationCurrency(lineAmount, currency)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals & Amount in Words */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white border border-[#E1E7EF] rounded-2xl p-4 shadow-2xs flex flex-col justify-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
            Amount in Words
          </div>
          <div className="text-xs font-semibold text-gray-900">
            {amountToWords(quotation.totalAmount, currency)}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E1E7EF] rounded-2xl p-4 shadow-2xs space-y-1.5 text-xs">
          <div className="flex justify-between text-gray-600">
            <span>Sub Total</span>
            <span className="font-mono font-semibold text-gray-800">
              {formatQuotationCurrency(quotation.subTotal, currency)}
            </span>
          </div>
          {Number(quotation.discountAmount || 0) > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>Discount</span>
              <span className="font-mono font-semibold text-gray-800">
                - {formatQuotationCurrency(quotation.discountAmount, currency)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-gray-600">
            <span>Tax ({Number(quotation.taxPercent || 0)}%)</span>
            <span className="font-mono font-semibold text-gray-800">
              {formatQuotationCurrency(quotation.taxAmount, currency)}
            </span>
          </div>
          <div className="pt-2 border-t border-[#E1E7EF] flex justify-between text-sm font-extrabold text-[#31747d]">
            <span>Grand Total</span>
            <span className="font-mono">{formatQuotationCurrency(quotation.totalAmount, currency)}</span>
          </div>
        </div>
      </div>

      {/* Commercial Terms & Conditions */}
      <div className="bg-white border border-[#E1E7EF] rounded-2xl p-4 shadow-2xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[#31747d] mb-2">
          Commercial Terms &amp; Conditions
        </h2>
        <FieldRow label="Delivery Terms" value={deliveryTerms} />
        <FieldRow label="Payment Terms" value={paymentTerms} />
        <FieldRow label="Warranty Terms" value={warrantyTerms} />
        <FieldRow label="Notes" value={notes} />
        {rejectionReason && <FieldRow label="Rejection / Revision Reason" value={rejectionReason} />}
      </div>

      {/* Revision History */}
      <div className="bg-white border border-[#E1E7EF] rounded-2xl overflow-hidden shadow-2xs">
        <div className="px-4 py-3 border-b border-[#E1E7EF] flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#31747d]">
            Revision History
          </h2>
          <span className="text-[11px] text-gray-500 font-medium">
            {revisions.length} revision{revisions.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse min-w-[540px]">
            <thead>
              <tr className="bg-gray-50 text-gray-600 text-[11px] uppercase tracking-wider border-b border-[#E1E7EF]">
                <th className="px-3 py-2 font-semibold">Revision</th>
                <th className="px-3 py-2 font-semibold">Quotation No.</th>
                <th className="px-3 py-2 font-semibold">Owner</th>
                <th className="px-3 py-2 text-right font-semibold">Amount</th>
                <th className="px-3 py-2 font-semibold">Status</th>
                <th className="px-3 py-2 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E1E7EF]">
              {revisions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-5 text-center text-gray-400">
                    No revision records found.
                  </td>
                </tr>
              ) : (
                revisions.map((rev) => (
                  <tr key={rev.id} className="hover:bg-gray-50/70">
                    <td className="px-3 py-2 font-mono font-bold text-[#31747d]">{rev.revisionCode}</td>
                    <td className="px-3 py-2 font-mono text-gray-800">{rev.quotationNumber}</td>
                    <td className="px-3 py-2 text-gray-700">{rev.ownerName || rev.createdByName || '-'}</td>
                    <td className="px-3 py-2 text-right font-mono font-semibold text-gray-900">
                      {formatQuotationCurrency(rev.totalAmount, currency)}
                    </td>
                    <td className="px-3 py-2">
                      <QuotationStatusBadge status={rev.status} />
                    </td>
                    <td className="px-3 py-2 font-mono text-gray-500 text-[11px]">
                      {formatCRMDate(rev.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default QuotationDocumentViewer;
