import React, { useEffect, useState } from 'react';
import BaseModal from '../../../shared/modals/BaseModal';
import SearchableDropdown from '../../../modules/crm/shared/components/SearchableDropdown';
import {
  ACCOUNT_STATUS_OPTIONS,
  CUSTOMER_CLASSIFICATION_OPTIONS,
  REASON_FOR_LOST_OPTIONS
} from '../constants/accountStatusOptions';
import accountService from '../services/accountService';

export const AccountChangeStatusModal = ({
  isOpen,
  onClose,
  account,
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
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !account) return;
    setStatus(initialStatus || account.status || 'new');
    setReasonForLost(account.reasonForLost || '');
    setStatusNote('');
    setPoValue(account.poValue ? String(account.poValue) : '');
    setOrderReceivedStatus(account.orderStatus || 'NEW');
    setQuotationGivenStatus(account.quotationStatus || 'NEW');
    setGstin(account.gstin || '');
    setJobNo(account.jobNo || '');
    setError('');
  }, [isOpen, account, initialStatus]);

  const accountId = account?.id || account?._id;
  const accountName = account?.accountName || account?.companyCustomerName || '-';
  const projectName = account?.projectName || '-';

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
      setError('PO Value (₹) is mandatory and must be greater than 0.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await accountService.changeStatus(accountId, {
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
      setError(err?.response?.data?.message || 'Failed to update account status.');
    } finally {
      setSubmitting(false);
    }
  };

  const subtitle = (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-gray-500 leading-snug">
      <span>
        Account No.{' '}
        <span className="font-semibold text-[#31747d]">{account?.accountNumber || '-'}</span>
      </span>
      <span className="text-gray-300">|</span>
      <span>
        Account Name: <span className="font-medium text-gray-800">{accountName}</span>
      </span>
      <span className="text-gray-300">|</span>
      <span>
        Project: <span className="font-medium text-gray-800">{projectName}</span>
      </span>
    </p>
  );

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Account Status"
      subtitle={subtitle}
      maxWidth="max-w-[640px]"
    >
      <form onSubmit={handleSubmit} className="space-y-3 text-xs">
        {error && (
          <div className="p-2.5 rounded-[8px] bg-red-50 border border-red-200 text-red-700 text-[12px]">
            {error}
          </div>
        )}

        {/* STATUS UPDATE */}
        <div className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Status Update
          </h3>

          <div>
            <label className="block text-[12px] font-medium text-gray-700 mb-1">
              Account Status <span className="text-red-500">*</span>
            </label>
            <SearchableDropdown
              value={status}
              options={ACCOUNT_STATUS_OPTIONS}
              placeholder="Select status..."
              onChange={(val) => setStatus(val)}
            />
          </div>

          {status === 'rejected' && (
            <div>
              <label className="block text-[12px] font-medium text-gray-700 mb-1">
                Reason For Lost <span className="text-red-500">*</span>
              </label>
              <SearchableDropdown
                value={reasonForLost}
                options={REASON_FOR_LOST_OPTIONS}
                placeholder="Select reason..."
                onChange={(val) => setReasonForLost(val)}
              />
            </div>
          )}
        </div>

        {/* PURCHASE ORDER INFORMATION */}
        {status === 'convert_to_po' && (
          <>
            <hr className="border-gray-200" />
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                Purchase Order Information
              </h3>

              <div>
                <label className="block text-[12px] font-medium text-gray-700 mb-1">
                  PO Value (₹) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={poValue}
                  onChange={(e) => setPoValue(e.target.value)}
                  placeholder="Enter PO Value..."
                  className="w-full h-[38px] px-3 border border-gray-200 rounded-[8px] text-[13px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#31747d]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1">
                    Status as per Order Received
                  </label>
                  <SearchableDropdown
                    value={orderReceivedStatus}
                    options={CUSTOMER_CLASSIFICATION_OPTIONS}
                    onChange={(val) => setOrderReceivedStatus(val)}
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1">
                    Status as per Quotation Given
                  </label>
                  <SearchableDropdown
                    value={quotationGivenStatus}
                    options={CUSTOMER_CLASSIFICATION_OPTIONS}
                    onChange={(val) => setQuotationGivenStatus(val)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1">GSTIN</label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    placeholder="Enter GSTIN..."
                    className="w-full h-[38px] px-3 border border-gray-200 rounded-[8px] text-[13px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#31747d]"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1">Job No.</label>
                  <input
                    type="text"
                    value={jobNo}
                    onChange={(e) => setJobNo(e.target.value)}
                    placeholder="Enter Job No..."
                    className="w-full h-[38px] px-3 border border-gray-200 rounded-[8px] text-[13px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#31747d]"
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {/* STATUS NOTE (Bottom) */}
        <hr className="border-gray-200" />
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              Status Note {status === 'not_quoted' && <span className="text-red-500">*</span>}
            </label>
            <span className="text-[11px] text-gray-400">
              Optional remarks about this status change
            </span>
          </div>
          <textarea
            rows={2}
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="Add status remarks..."
            className="w-full min-h-[52px] p-2.5 border border-gray-200 rounded-[8px] text-[13px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#31747d] resize-y"
          />
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-2 pt-3 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-[38px] rounded-[8px] border border-gray-200 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 h-[38px] rounded-[8px] bg-[#31747d] text-[13px] font-semibold text-white hover:bg-[#275e65] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting
              ? 'Saving...'
              : status === 'convert_to_po'
                ? 'Convert'
                : 'Update Status'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

export default AccountChangeStatusModal;
