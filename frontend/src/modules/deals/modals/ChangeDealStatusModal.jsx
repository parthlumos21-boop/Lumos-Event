import React, { useEffect, useState } from 'react';
import BaseModal from '../../../shared/modals/BaseModal';
import dealService from '../services/dealService';

const DEAL_STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

export const ChangeDealStatusModal = ({ isOpen, onClose, deal, onUpdated }) => {
  const [status, setStatus] = useState('new');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setStatus(deal?.status || deal?.stage || 'new');
    setRemarks('');
    setError('');
  }, [isOpen, deal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await dealService.updateStatus(deal.id || deal._id, {
        status,
        remarks: remarks.trim() || undefined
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
      subtitle={deal ? `${deal.dealNumber || ''} — ${deal.projectName || deal.dealName || ''}` : ''}
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700">{error}</div>
        )}

        <div>
          <label className="block font-semibold text-gray-700 mb-1">New Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none capitalize"
          >
            {DEAL_STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Remarks (Optional)</label>
          <textarea
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Status change notes..."
            className="w-full p-2.5 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 font-semibold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-[#31747d] text-white hover:bg-[#275e65] font-semibold disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Updating...' : 'Update Status'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

export default ChangeDealStatusModal;
