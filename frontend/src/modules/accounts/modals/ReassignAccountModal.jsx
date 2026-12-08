import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ChevronDown } from 'lucide-react';
import BaseModal from '../../../shared/modals/BaseModal';
import OwnerField from '../../../shared/components/form/OwnerField';
import ReminderScheduleFields from '../../../shared/forms/ReminderScheduleFields';
import { buildReminderPayload, toLocalDateString } from '../../../shared/utilities/reminderSchedule';
import accountService from '../services/accountService';

export const ReassignAccountModal = ({ isOpen, onClose, account, onReassigned }) => {
  const formId = 'transfer-account-ownership-form';
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [addReminder, setAddReminder] = useState(true);
  const [reminderTiming, setReminderTiming] = useState('Now');
  const [reminderDatePreset, setReminderDatePreset] = useState(() => toLocalDateString());
  const [customDate, setCustomDate] = useState(() => toLocalDateString());
  const [reminderTimeSlot, setReminderTimeSlot] = useState('10:00');
  const [customTime, setCustomTime] = useState('10:00');
  const [message, setMessage] = useState('Account has been assigned to you');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const today = toLocalDateString();
    setSelectedUserId('');
    setHandoverOpen(false);
    setDescription('');
    setAddReminder(true);
    setReminderTiming('Now');
    setReminderDatePreset(today);
    setCustomDate(today);
    setReminderTimeSlot('10:00');
    setCustomTime('10:00');
    setMessage('Account has been assigned to you');
    setError('');
    accountService.getUserOptions().then(setUsers).catch(() => setUsers([]));
  }, [isOpen, account]);

  const vertical = (account?.verticalName || account?.accountCategory || '').trim().toLowerCase();

  const eligibleUsers = useMemo(() => {
    if (!vertical) return users;
    const matched = users.filter((u) => (u.department || '').trim().toLowerCase() === vertical);
    return matched.length > 0 ? matched : users;
  }, [users, vertical]);

  const userOptions = useMemo(
    () => eligibleUsers.map((u) => ({ value: u.id || u._id, label: u.name })),
    [eligibleUsers]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const target = users.find((u) => u.id === selectedUserId || u._id === selectedUserId);
    if (!target) {
      setError('Please select a New Account Owner.');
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
      await accountService.reassign(account.id || account._id, {
        ownerUserId: target.id || target._id,
        ownerCode: target.ownerCode,
        accountOwner: target.name,
        accountOwnerEmail: target.email,
        description: description.trim() || undefined,
        ...reminderPayload
      });
      onReassigned?.();
      onClose?.();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to transfer account ownership.');
    } finally {
      setSubmitting(false);
    }
  };

  const currentOwnerName = account?.accountOwner || account?.ownerName || 'Unassigned';
  const accountDisplayName =
    account?.accountName || account?.projectName || account?.companyCustomerName || '';
  const subtitle = (
    <div className="space-y-0.5 text-[12px] text-gray-500">
      <p className="text-[#31747d] font-medium">
        {account?.accountNumber
          ? `${account.accountNumber} · Ownership transfer`
          : 'Ownership transfer'}
      </p>
      {accountDisplayName && <p className="truncate">{accountDisplayName}</p>}
    </div>
  );

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      title="Transfer Account Ownership"
      subtitle={subtitle}
      maxWidth="max-w-[520px]"
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-4 text-xs">
        {error && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[12px]">
            {error}
          </div>
        )}

        {/* ASSIGNMENT */}
        <section className="space-y-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Assignment
          </h3>
          <div className="p-3 rounded-xl border border-[#E2E6E7] bg-white space-y-2.5">
            <OwnerField
              mode="readOnly"
              label="Current Account Owner"
              ownerName={currentOwnerName}
              subLabel="Current owner"
            />

            <div className="flex justify-center">
              <div className="w-6 h-6 rounded-full bg-[#F4F7F7] border border-[#E2E6E7] flex items-center justify-center text-gray-400">
                <ArrowDown size={13} />
              </div>
            </div>

            <OwnerField
              mode="selectable"
              label="New Account Owner"
              required
              placeholder="Select employee"
              searchPlaceholder="Search employee..."
              options={userOptions}
              value={selectedUserId}
              onChange={setSelectedUserId}
            />
          </div>
        </section>

        {/* HANDOVER DETAILS */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              Handover Details
            </h3>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
              Optional
            </span>
          </div>

          <div className="rounded-xl border border-[#E2E6E7] bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setHandoverOpen((prev) => !prev)}
              className="w-full px-3 py-2.5 flex items-center justify-between text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <span>Add handover notes</span>
              <ChevronDown
                size={15}
                className={`text-gray-400 transition-transform duration-150 ${handoverOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {handoverOpen && (
              <div className="px-3 pb-3 pt-1 border-t border-gray-100">
                <label className="block text-[12px] font-medium text-gray-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Reason for transferring this account..."
                  className="w-full min-h-[68px] p-2.5 border border-[#E2E6E7] rounded-[8px] text-[13px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#31747d] resize-y"
                />
              </div>
            )}
          </div>
        </section>

        {/* NOTIFICATION */}
        <section className="space-y-2.5">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            Notification
          </h3>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-gray-800">Notify new owner</p>
              <p className="text-[11px] text-gray-500">Send an assignment reminder</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={addReminder}
              onClick={() => setAddReminder((prev) => !prev)}
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                addReminder ? 'bg-[#31747d]' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                  addReminder ? 'translate-x-4' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {addReminder && (
            <div className="p-3 rounded-xl border border-[#E2E6E7] bg-[#F8FAFC] space-y-2.5">
              <ReminderScheduleFields
                ownerLabel="Account Owner"
                hideToggleCheckbox
                addReminder={addReminder}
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
            </div>
          )}
        </section>
        <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-gray-200 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 h-9 rounded-lg bg-[#31747d] text-[13px] font-semibold text-white hover:bg-[#275e65] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Transferring...' : 'Transfer Ownership'}
          </button>
        </div>
      </form>
    </BaseModal>
  );
};

export default ReassignAccountModal;
