import React, { useEffect, useState } from 'react';
import BaseModal from '../../../shared/modals/BaseModal';
import {
  DEAL_CUSTOMER_CLASSIFICATION_OPTIONS,
  DEAL_REASON_FOR_LOST_OPTIONS,
  DEAL_STATUS_OPTIONS
} from '../constants/dealStatusOptions';
import dealService from '../services/dealService';

export const DealChangeStatusModal = ({
  isOpen,
  onClose,
  deal,
  initialStatus = null,
  onUpdated
}) => {
  const [status, setStatus] = useState('new');
  const [reasonForLost, setReasonForLost] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [poValue, setPoValue] = useState('');
  const [orderReceivedStatus, setOrderReceivedStatus] = useState('NEW');
  const [quotationGivenStatus, setQuotationGivenStatus] = useState('NEW');
  const [gstin, setGstin] = useState('');
  const [jobNo, setJobNo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [savingPoOnly, setSavingPoOnly] = useState(false);
  const [error, setError] = useState('');
  const [poSuccess, setPoSuccess] = useState('');

  useEffect(() => {
    if (!isOpen || !deal) return;
    setStatus(initialStatus || deal.status || 'new');
    setReasonForLost(deal.reasonForLost || '');
    setStatusNote('');
    setPoValue(deal.poValue ? String(deal.poValue) : '');
    setOrderReceivedStatus(deal.orderStatus || 'NEW');
    setQuotationGivenStatus(deal.quotationStatus || 'NEW');
    setGstin(deal.gstin || '');
    setJobNo(deal.jobNo || '');
    setError('');
    setPoSuccess('');
  }, [isOpen, deal]);

  const dealId = deal?.id || deal?._id;

  const handleSavePoValueOnly = async () => {
    const numericPo = Number(poValue);
    if (!numericPo || numericPo <= 0) {
      setError('Please enter a valid PO Value greater than 0.');
      return;
    }
    setSavingPoOnly(true);
    setError('');
    setPoSuccess('');
    try {
      await dealService.savePoValue(dealId, numericPo);
      setPoSuccess('PO Value saved.');
      onUpdated?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save PO Value.');
    } finally {
      setSavingPoOnly(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (status === 'not_quoted' && !statusNote.trim()) {
      setError('Status Note is mandatory when status is Not Quoted.');
      return;
    }
    if (status === 'rejected' && !reasonForLost) {
      setError('Please select a Reason For Lost.');
      return;
    }
    if (status === 'convert_to_po' && (!Number(poValue) || Number(poValue) <= 0)) {
      setError('PO Value is mandatory and must be greater than 0.');
      return;
    }

    setSubmitting(true);
    setError('');
    setPoSuccess('');
    try {
      await dealService.changeStatus(dealId, {
        status,
        reasonForLost: status === 'rejected' ? reasonForLost : undefined,
        statusNote: statusNote.trim() || undefined,
        poValue: status === 'convert_to_po' ? Number(poValue) : undefined,
        orderReceivedStatus: status === 'convert_to_po' ? orderReceivedStatus : undefined,
        quotationGivenStatus: status === 'convert_to_po' ? quotationGivenStatus : undefined,
        gstin: status === 'convert_to_po' ? gstin.trim() || undefined : undefined,
        jobNo: status === 'convert_to_po' ? jobNo.trim() || undefined : undefined
      });
      onUpdated?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update deal status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Deal Status"
      subtitle={deal?.dealNumber ? `Deal No: ${deal.dealNumber}` : ''}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        {error && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700">{error}</div>
        )}
        {poSuccess && (
          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
            {poSuccess}
          </div>
        )}

        {/* A. Deal Context Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-200">
          <div>
            <span className="block text-[10px] font-bold uppercase text-gray-400">Deal Name</span>
            <span className="font-semibold text-gray-800 break-words">
              {deal?.dealName || deal?.projectName || '-'}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-gray-400">Deal No.</span>
            <span className="font-mono font-semibold text-[#31747d]">{deal?.dealNumber || '-'}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-gray-400">Contact Name</span>
            <span className="font-semibold text-gray-800">{deal?.contactPerson || '-'}</span>
          </div>
          <div>
            <span className="block text-[10px] font-bold uppercase text-gray-400">Email ID</span>
            <span className="font-medium text-gray-700 break-all">{deal?.contactEmail || '-'}</span>
          </div>
          <div className="sm:col-span-2">
            <span className="block text-[10px] font-bold uppercase text-gray-400">Company Name</span>
            <span className="font-semibold text-gray-800">
              {deal?.accountName || deal?.linkedAccountName || deal?.customerName || '-'}
            </span>
          </div>
        </div>

        {/* B. Deal Status */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">Deal Status *</label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setError('');
            }}
            className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
          >
            {DEAL_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* C. Reason For Lost */}
        {status === 'rejected' && (
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Reason For Lost *</label>
            <select
              value={reasonForLost}
              onChange={(e) => setReasonForLost(e.target.value)}
              className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
            >
              <option value="">Select Reason For Lost...</option>
              {DEAL_REASON_FOR_LOST_OPTIONS.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* D. Status Note */}
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Status Note {status === 'not_quoted' ? '*' : '(Optional)'}
          </label>
          <textarea
            rows={2}
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder={
              status === 'not_quoted'
                ? 'Mandatory note explaining why not quoted...'
                : 'Add status remarks...'
            }
            className="w-full p-2.5 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
          />
        </div>

        {/* E. PO Converted Details */}
        {status === 'convert_to_po' && (
          <div className="p-3.5 rounded-xl bg-[#31747d]/5 border border-[#31747d]/20 space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#31747d]">
              PO Converted Details
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">PO Value (INR) *</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  value={poValue}
                  onChange={(e) => setPoValue(e.target.value)}
                  placeholder="Enter PO Value..."
                  className="flex-1 h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={savingPoOnly}
                  onClick={handleSavePoValueOnly}
                  className="px-3 h-9 rounded-lg border border-[#31747d] text-[#31747d] hover:bg-[#31747d] hover:text-white font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {savingPoOnly ? 'Saving...' : 'Save PO Value'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Status Of Customer As Per Order Received
                </label>
                <select
                  value={orderReceivedStatus}
                  onChange={(e) => setOrderReceivedStatus(e.target.value)}
                  className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
                >
                  {DEAL_CUSTOMER_CLASSIFICATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Status Of Customer As Per Quotation Given
                </label>
                <select
                  value={quotationGivenStatus}
                  onChange={(e) => setQuotationGivenStatus(e.target.value)}
                  className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
                >
                  {DEAL_CUSTOMER_CLASSIFICATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">GSTIN</label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value)}
                  placeholder="Enter GSTIN..."
                  className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Job No</label>
                <input
                  type="text"
                  value={jobNo}
                  onChange={(e) => setJobNo(e.target.value)}
                  placeholder="Enter Job No..."
                  className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* F. Form Actions */}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold cursor-pointer"
          >
            Close
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-[#31747d] text-white hover:bg-[#275e65] font-semibold disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? 'Saving...'
              : status === 'convert_to_po'
                ? 'Convert To PO'
                : 'Save'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

export default DealChangeStatusModal;
