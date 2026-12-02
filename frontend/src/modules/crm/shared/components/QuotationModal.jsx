import React, { useState } from 'react';
import { CheckCircle2, Download, History, Loader2, XCircle } from 'lucide-react';
import crmSharedApi from '../services/crmSharedApi';
import quotationApi from '../services/quotationApi';
import { formatCRMDate, formatCurrencyINR } from '../constants/crmOptions';
import useQuotation from '../hooks/useQuotation';
import QuotationHeader from './quotation/QuotationHeader';
import QuotationDetails from './quotation/QuotationDetails';
import OrganizationDetails from './quotation/OrganizationDetails';
import ClientDetails from './quotation/ClientDetails';
import QuotationFooter from './quotation/QuotationFooter';
import QuotationRevisionHistory from './quotation/QuotationRevisionHistory';

export const QuotationModal = ({
  isOpen,
  mode = 'create', // 'create' | 'view'
  onClose,
  entityType,
  entityId,
  customerName,
  projectName,
  quotations = [],
  onCreated
}) => {
  const [actionBusyId, setActionBusyId] = useState('');
  const [actionError, setActionError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);

  const {
    form,
    revisionAmounts,
    contextData,
    loadingContext,
    saving,
    error,
    updateField,
    updateRevisionAmount,
    submitQuotation,
    reloadContext
  } = useQuotation({
    isOpen,
    mode,
    entityType,
    entityId,
    customerName,
    projectName
  });

  if (!isOpen) return null;

  const hasExisting = Boolean(contextData?.latestQuotationId);
  const nextAllowed = contextData ? Boolean(contextData.nextRevisionAllowed) : true;
  const activeCode = hasExisting && nextAllowed ? contextData.nextRevisionCode : form.currentRevision || 'R0';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const created = await submitQuotation();
    if (created) {
      onCreated?.();
      onClose();
    }
  };

  const handleApprove = async (qId, revId) => {
    setActionBusyId(revId || qId);
    setActionError('');
    try {
      await quotationApi.approveRevision(qId, revId || qId, 'Approved');
      await reloadContext();
      onCreated?.();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to approve revision.');
    } finally {
      setActionBusyId('');
    }
  };

  const handleReject = async (qId, revId) => {
    setActionBusyId(revId || qId);
    setActionError('');
    try {
      await quotationApi.rejectRevision(qId, revId || qId, 'Rejected');
      await reloadContext();
      onCreated?.();
    } catch (err) {
      setActionError(err?.response?.data?.message || 'Failed to reject revision.');
    } finally {
      setActionBusyId('');
    }
  };

  const rawFooterAmt = revisionAmounts[activeCode];
  const displayTotal =
    rawFooterAmt !== undefined && rawFooterAmt !== null && String(rawFooterAmt).trim() !== '' && !Number.isNaN(Number(rawFooterAmt))
      ? Number(rawFooterAmt).toLocaleString('en-IN')
      : '';

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs font-sans">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-5xl border border-[#E5E9EF] overflow-hidden max-h-[92vh] flex flex-col">
          <QuotationHeader
            mode={mode}
            profileName={form.accountName || customerName}
            quotationsCount={quotations.length}
            saving={saving}
            onClose={onClose}
          />

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 text-xs">
            {mode === 'view' ? (
              quotations.length === 0 ? (
                <p className="text-center text-[#70798B] italic py-8">No quotations generated yet.</p>
              ) : (
                <div className="space-y-3">
                  {actionError && (
                    <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
                      {actionError}
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setHistoryOpen(true)}
                      className="px-3 py-1.5 rounded-lg border border-[#E5E9EF] bg-[#F7F8FA] text-[#347F88] font-semibold hover:border-[#347F88] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <History size={13} />
                      <span>Open Revision History ({contextData?.savedRevisions?.length || quotations.length})</span>
                    </button>
                  </div>

                  {quotations.map((q) => {
                    const qId = q._id || q.id;
                    const busy = actionBusyId === qId;
                    const isSuperseded = q.status === 'SUPERSEDED';
                    const isApproved = q.status === 'Approved';
                    const isRejected = q.status === 'Rejected';
                    return (
                      <div
                        key={qId}
                        className="p-3.5 rounded-xl border border-[#E5E9EF] bg-[#F7F8FA] flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-[#202938] font-mono">
                              {q.quotationNumber}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-white border border-[#E5E9EF] text-[10px] font-bold text-[#347F88]">
                              {q.revisionCode || 'R0'}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                isApproved
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : isRejected
                                  ? 'bg-rose-50 text-rose-700'
                                  : isSuperseded
                                  ? 'bg-gray-200 text-gray-600'
                                  : 'bg-sky-50 text-sky-700'
                              }`}
                            >
                              {q.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#70798B]">
                            Total:{' '}
                            <strong className="text-[#347F88]">
                              {!q.currency || q.currency === 'INR'
                                ? formatCurrencyINR(q.totalAmount)
                                : `${q.currency} ${Number(q.totalAmount ?? 0).toLocaleString('en-IN')}`}
                            </strong>{' '}
                            • {formatCRMDate(q.createdAt)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {!isSuperseded && !isApproved && !isRejected && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleApprove(qId, qId)}
                                className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 size={12} />
                                <span>Approve</span>
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleReject(qId, qId)}
                                className="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 font-semibold hover:bg-rose-100 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <XCircle size={12} />
                                <span>Reject</span>
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => crmSharedApi.downloadQuotationPDF(qId, q.quotationNumber)}
                            className="px-3 py-1.5 rounded-lg bg-[#347F88] hover:bg-[#2a676f] text-white font-semibold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Download size={13} />
                            <span>Download PDF</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : (
              <form id="quotation-create-form" onSubmit={handleSubmit} className="space-y-4">
                {loadingContext && (
                  <div className="flex items-center gap-2 text-xs text-[#70798B]">
                    <Loader2 size={14} className="animate-spin text-[#347F88]" />
                    <span>Loading quotation context...</span>
                  </div>
                )}

                {error && (
                  <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-600">
                    {error}
                  </div>
                )}

                {/* Desktop >1000px: 2-column side-by-side; <=1000px: stacked */}
                <div className="grid grid-cols-1 min-[1001px]:grid-cols-2 gap-5">
                  <QuotationDetails
                    form={form}
                    onChange={updateField}
                    revisionContext={contextData}
                    revisionAmounts={revisionAmounts}
                    onRevisionAmountChange={updateRevisionAmount}
                    loadingContext={loadingContext}
                    onOpenHistory={() => setHistoryOpen(true)}
                  />
                  <OrganizationDetails form={form} onChange={updateField} />
                </div>

                <ClientDetails form={form} onChange={updateField} />
              </form>
            )}
          </div>

          {mode === 'create' && (
            <QuotationFooter
              amountDisplay={displayTotal}
              currency={form.currency}
              saving={saving}
              isRevision={hasExisting && nextAllowed}
              onCancel={onClose}
            />
          )}
        </div>
      </div>

      <QuotationRevisionHistory
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        revisions={contextData?.savedRevisions || []}
        currency={form.currency || 'INR'}
        loading={loadingContext}
        error={actionError}
        onApprove={(rev) => handleApprove(rev.quotationId, rev.id)}
        onReject={(rev) => handleReject(rev.quotationId, rev.id)}
        onDownloadPdf={(rev) => crmSharedApi.downloadQuotationPDF(rev.quotationId, rev.quotationNumber)}
      />
    </>
  );
};

export default QuotationModal;
