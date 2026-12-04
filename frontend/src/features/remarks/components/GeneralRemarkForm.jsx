import React from 'react';
import ReminderForm from './ReminderForm';

export const GeneralRemarkForm = ({
  content,
  onContentChange,
  reminder,
  onReminderChange,
  userOptions = [],
  ownerUserId = ''
}) => (
  <div className="space-y-3">
    <div>
      <label className="block text-xs font-semibold text-gray-700 mb-1.5">
        Remark Details <span className="text-red-500">*</span>
      </label>
      <textarea
        rows={3}
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        placeholder="Enter general remark or update..."
        className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none"
      />
    </div>

    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={Boolean(reminder.enabled)}
        onChange={(e) => onReminderChange({ ...reminder, enabled: e.target.checked })}
        className="w-4 h-4 accent-[#31747d] rounded cursor-pointer"
      />
      <span className="text-xs font-semibold text-gray-800">Add Reminder / Follow-Up</span>
    </label>

    {reminder.enabled && (
      <ReminderForm
        reminder={reminder}
        onChange={onReminderChange}
        userOptions={userOptions}
        ownerUserId={ownerUserId}
      />
    )}
  </div>
);

export default GeneralRemarkForm;
