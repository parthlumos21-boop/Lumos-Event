import React, { useState } from 'react';
import { X, Bell, Loader2 } from 'lucide-react';
import SearchableSelect from '../../../../components/common/SearchableSelect';
import TimePicker from '../../../../components/common/TimePicker';
import crmSharedApi from '../services/crmSharedApi';

export const ReminderModal = ({
  isOpen,
  onClose,
  entityType,
  entityId,
  userOptions = [],
  onCreated
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('11:00');
  const [assignedToUserId, setAssignedToUserId] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !date || !time) {
      setError('Title, date, and time are required.');
      return;
    }
    const chosen = userOptions.find((u) => String(u._id) === String(assignedToUserId));
    setSaving(true);
    setError('');
    try {
      await crmSharedApi.createReminder({
        entityType,
        entityId,
        title: title.trim(),
        description: description.trim(),
        remindAt: new Date(`${date}T${time}:00`).toISOString(),
        assignedToUserId: chosen?._id,
        assignedToName: chosen?.name
      });
      setTitle('');
      setDescription('');
      onCreated?.();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to add reminder.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#31747d]/10 text-[#31747d] flex items-center justify-center">
              <Bell size={15} />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Add Reminder</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Reminder Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Follow up on quotation approval"
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Time *</label>
              <TimePicker required value={time} onChange={setTime} />
            </div>
          </div>

          <SearchableSelect
            label="Assign To"
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={userOptions.map((u) => ({ value: u._id, label: `${u.name} (${u.role})` }))}
            value={assignedToUserId}
            onChange={setAssignedToUserId}
            placeholder="Assign to team member (optional)..."
            searchPlaceholder="Search team member..."
          />

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional reminder notes..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-[#31747d] text-white font-semibold hover:bg-[#275e65] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {saving && <Loader2 size={13} className="animate-spin" />}
              <span>Save Reminder</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReminderModal;
