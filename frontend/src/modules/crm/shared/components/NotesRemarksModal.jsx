import React, { useState } from 'react';
import { X, MessageSquare, Loader2 } from 'lucide-react';
import SearchableSelect from '../../../../components/common/SearchableSelect';
import crmSharedApi from '../services/crmSharedApi';

const TABS = [
  { key: 'general', label: 'General' },
  { key: 'feedback', label: 'Feedback' },
  { key: 'follow-up', label: 'Follow-up' }
];

export const NotesRemarksModal = ({
  isOpen,
  onClose,
  entityType,
  entityId,
  userOptions = [],
  onSaved
}) => {
  const [activeTab, setActiveTab] = useState('general');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpStatus, setFollowUpStatus] = useState('Pending');
  const [assignedTo, setAssignedTo] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!notes.trim()) {
      setError('Please enter note/remark details.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await crmSharedApi.addActivity({
        entityType,
        entityId,
        tab: activeTab,
        title: title.trim() || `${activeTab.toUpperCase()} Note`,
        notes: notes.trim(),
        followUpDate: activeTab === 'follow-up' ? followUpDate : undefined,
        followUpStatus: activeTab === 'follow-up' ? followUpStatus : undefined,
        assignedTo: activeTab === 'follow-up' ? assignedTo : undefined
      });
      setTitle('');
      setNotes('');
      setFollowUpDate('');
      onSaved?.();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save note.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#31747d]/10 text-[#31747d] flex items-center justify-center">
              <MessageSquare size={15} />
            </div>
            <h3 className="text-sm font-bold text-gray-900">Add Notes / Remarks</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* 3 Tabs: General, Feedback, Follow-up */}
        <div className="px-5 pt-3 flex items-center gap-1.5 border-b border-gray-100 pb-3">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === t.key
                  ? 'bg-[#31747d] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {error && (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Subject / Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                activeTab === 'general'
                  ? 'e.g. Site Visit Observation'
                  : activeTab === 'feedback'
                  ? 'e.g. Client Discussion Feedback'
                  : 'e.g. Next Follow-up Call'
              }
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
            />
          </div>

          {activeTab === 'follow-up' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Next Follow-up Date</label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Status</label>
                <select
                  value={followUpStatus}
                  onChange={(e) => setFollowUpStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
                >
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <SearchableSelect
                  label="Assigned User"
                  labelClassName="block text-xs font-semibold text-gray-700 mb-1"
                  options={userOptions.map((u) => ({ value: u.name, label: `${u.name} (${u.role})` }))}
                  value={assignedTo}
                  onChange={setAssignedTo}
                  placeholder="Select assigned user..."
                  searchPlaceholder="Search team member..."
                />
              </div>
            </div>
          )}

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              {activeTab === 'feedback' ? 'Customer Feedback *' : 'Notes / Remarks *'}
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Write detailed notes..."
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none resize-y"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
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
              <span>Save Note</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NotesRemarksModal;
