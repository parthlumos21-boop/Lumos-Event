import React, { useEffect, useState } from 'react';
import BaseModal from '../../../shared/modals/BaseModal';
import ReminderScheduleFields from '../../../shared/forms/ReminderScheduleFields';
import { buildReminderPayload, toLocalDateString } from '../../../shared/utilities/reminderSchedule';
import dealService from '../services/dealService';

export const ReassignDealFormBody = ({ deal, onClose, onReassigned }) => {
  const [users, setUsers] = useState([]);
  const [ownerUserId, setOwnerUserId] = useState('');
  const [description, setDescription] = useState('');
  const [internalComments, setInternalComments] = useState('');
  const [addReminder, setAddReminder] = useState(true);
  const [reminderTiming, setReminderTiming] = useState('Now');
  const [reminderDatePreset, setReminderDatePreset] = useState(() => toLocalDateString());
  const [customDate, setCustomDate] = useState(() => toLocalDateString());
  const [reminderTimeSlot, setReminderTimeSlot] = useState('10:00');
  const [customTime, setCustomTime] = useState('10:00');
  const [message, setMessage] = useState('Deal has been assigned to you');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const today = toLocalDateString();
    setOwnerUserId(deal?.ownerUserId || '');
    setDescription('');
    setInternalComments('');
    setAddReminder(true);
    setReminderTiming('Now');
    setReminderDatePreset(today);
    setCustomDate(today);
    setReminderTimeSlot('10:00');
    setCustomTime('10:00');
    setMessage('Deal has been assigned to you');
    setError('');
    dealService.getUserOptions().then(setUsers).catch(() => setUsers([]));
  }, [deal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const target = users.find((u) => u.id === ownerUserId || u._id === ownerUserId);
    if (!target) {
      setError('Please select a New Deal Owner.');
      return;
    }

    const reminderPayload = buildReminderPayload({
      addReminder,
      reminderTiming,
      reminderDatePreset,
      customDate,
      reminderTimeSlot,
      customTime,
      message
    });

    if (reminderPayload.addReminder && reminderTiming === 'Different Time' && !reminderPayload.reminderDate) {
      setError('Please select a reminder date.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await dealService.reassign(deal.id || deal._id, {
        ownerUserId: target.id || target._id,
        ownerCode: target.ownerCode,
        dealOwner: target.name,
        dealOwnerEmail: target.email,
        description: description.trim() || undefined,
        internalComments: internalComments.trim() || undefined,
        ...reminderPayload
      });
      onReassigned?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to reassign deal.');
    } finally {
      setSubmitting(false);
    }
  };

  const dealDisplayName =
    deal?.dealName || deal?.projectName || deal?.companyCustomerName || deal?.dealNumber || '-';

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
      {error && (
        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700">{error}</div>
      )}

      <div>
        <label className="block font-semibold text-gray-700 mb-1">Deal Name</label>
        <input
          type="text"
          readOnly
          value={dealDisplayName}
          className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-gray-100 text-gray-700 font-medium cursor-not-allowed"
        />
      </div>

      <div>
        <label className="block font-semibold text-gray-700 mb-1">New Deal Owner *</label>
        <select
          value={ownerUserId}
          onChange={(e) => setOwnerUserId(e.target.value)}
          className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
        >
          <option value="">Select Deal Owner...</option>
          {users.map((u) => (
            <option key={u.id || u._id} value={u.id || u._id}>
              {u.name} {u.ownerCode ? `(#${u.ownerCode})` : ''} — {u.department || 'General'}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block font-semibold text-gray-700 mb-1">Description</label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Reason or handover notes..."
          className="w-full p-2.5 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
        />
      </div>

      <div>
        <label className="block font-semibold text-gray-700 mb-1">Internal Comments</label>
        <textarea
          rows={2}
          value={internalComments}
          onChange={(e) => setInternalComments(e.target.value)}
          placeholder="Internal comments (stored separately from public description)"
          className="w-full p-2.5 border border-gray-200 rounded-lg bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
        />
      </div>

      <ReminderScheduleFields
        ownerLabel="Deal Owner"
        addReminder={addReminder}
        onAddReminderChange={setAddReminder}
        reminderTiming={reminderTiming}
        onReminderTimingChange={setReminderTiming}
        reminderDatePreset={reminderDatePreset}
        onReminderDatePresetChange={setReminderDatePreset}
        customDate={customDate}
        onCustomDateChange={setCustomDate}
        reminderTimeSlot={reminderTimeSlot}
        onReminderTimeSlotChange={setReminderTimeSlot}
        customTime={customTime}
        onCustomTimeChange={setCustomTime}
        message={message}
        onMessageChange={setMessage}
      />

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
          {submitting ? 'Saving...' : 'Save'}
        </button>
      </div>
    </form>
  );
};

export const ReassignDealModal = ({ isOpen, onClose, deal, onReassigned }) => (
  <BaseModal
    isOpen={isOpen}
    onClose={onClose}
    title="Re-Assign Deal"
    subtitle={deal?.dealNumber ? `Deal No: ${deal.dealNumber}` : ''}
    maxWidth="max-w-xl"
  >
    {deal && <ReassignDealFormBody deal={deal} onClose={onClose} onReassigned={onReassigned} />}
  </BaseModal>
);

export default ReassignDealModal;
