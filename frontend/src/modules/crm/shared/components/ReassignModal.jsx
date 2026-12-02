import React, { useState } from 'react';
import { X, UserCog, Loader2 } from 'lucide-react';
import SearchableSelect from '../../../../components/common/SearchableSelect';

export const ReassignModal = ({
  isOpen,
  onClose,
  title = 'Re-Assign Owner',
  currentOwner = '',
  userOptions = [],
  onConfirm
}) => {
  const [selectedUserId, setSelectedUserId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const chosen = userOptions.find((u) => String(u._id) === String(selectedUserId));
    if (!chosen) {
      setError('Please select a new owner.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onConfirm({
        newOwnerUserId: chosen._id,
        newOwnerName: chosen.name,
        newOwnerEmail: chosen.email
      });
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to reassign.');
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
              <UserCog size={15} />
            </div>
            <h3 className="text-sm font-bold text-gray-900">{title}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600">
              {error}
            </div>
          )}

          <div className="p-3 rounded-xl bg-gray-50 border border-gray-200">
            <span className="text-[10px] font-bold uppercase text-gray-400 block">Current Owner</span>
            <span className="font-bold text-gray-800">{currentOwner || 'Unassigned'}</span>
          </div>

          <SearchableSelect
            label="New Owner"
            required
            labelClassName="block text-xs font-semibold text-gray-700 mb-1"
            options={userOptions.map((u) => ({ value: u._id, label: `${u.name} (${u.role})` }))}
            value={selectedUserId}
            onChange={setSelectedUserId}
            placeholder="Select new owner..."
            searchPlaceholder="Search team member..."
          />

          <p className="text-[11px] text-gray-400">
            Original creator (createdBy) audit information will remain preserved.
          </p>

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
              <span>Confirm Re-Assign</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReassignModal;
