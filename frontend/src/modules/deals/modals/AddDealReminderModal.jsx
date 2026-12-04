import React, { useEffect, useState } from 'react';
import BaseModal from '../../../shared/modals/BaseModal';
import dealService from '../services/dealService';

export const AddDealReminderModal = ({ isOpen, onClose, deal, onAdded }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTitle(deal?.dealNumber ? `Follow up on ${deal.dealNumber}` : 'Deal Follow-up');
    setDate(new Date().toISOString().slice(0, 10));
    setTime('10:00');
    setDescription('');
    setError('');
  }, [isOpen, deal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date) {
      setError('Reminder date is required.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await dealService.addReminder({
        entityType: 'deal',
        entityId: deal.id || deal._id,
        title: title.trim() || 'Deal Follow-up',
        description: description.trim() || undefined,
        remindAt: new Date(`${date}T${time || '10:00'}:00`).toISOString()
      });
      onAdded?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create reminder.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Deal Reminder"
      subtitle={deal ? `${deal.dealNumber || ''} — ${deal.projectName || deal.dealName || ''}` : ''}
    >
      <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
        {error && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700">{error}</div>
        )}

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Date *</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
            />
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Message / Notes</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Reminder notes..."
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
            {submitting ? 'Saving...' : 'Add Reminder'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

export default AddDealReminderModal;
