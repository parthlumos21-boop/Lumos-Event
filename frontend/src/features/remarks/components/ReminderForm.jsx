import React from 'react';
import SearchableSelect from '../../../components/common/SearchableSelect';
import { getQuickReminderDate } from '../utils/remarkFormatting';

const QUICK_TIMES = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
const ACTIONS = ['Call', 'Meeting', 'Site Visit', 'Follow Up', 'Demo', 'Proposal', 'Payment Followup', 'Other'];
const PRIORITIES = ['High', 'Medium', 'Low'];

export const ReminderForm = ({ reminder, onChange, userOptions = [], ownerUserId = '' }) => {
  const userSelectOptions = userOptions.map((u) => ({
    value: u._id || u.id,
    label: `${u.name}${u.role ? ` (${u.role})` : ''}`
  }));

  const update = (patch) => onChange({ ...reminder, ...patch });

  return (
    <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-200 space-y-3 text-xs">
      {/* Date Presets + Custom Date */}
      <div>
        <label className="block font-semibold text-gray-700 mb-1">
          Reminder Date <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-wrap gap-1.5 mb-2">
          {[
            { key: 'today', label: 'Today' },
            { key: 'tomorrow', label: 'Tomorrow' },
            { key: 'next_week', label: 'Next Week' }
          ].map((p) => {
            const val = getQuickReminderDate(p.key);
            const active = reminder.reminderDate === val;
            return (
              <button
                key={p.key}
                type="button"
                onClick={() => update({ reminderDate: val })}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                  active
                    ? 'bg-[#31747d] text-white border-[#31747d]'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-[#31747d]'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <input
          type="date"
          value={reminder.reminderDate || ''}
          onChange={(e) => update({ reminderDate: e.target.value })}
          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:border-[#31747d] focus:outline-none"
        />
      </div>

      {/* Time Presets (09:00 - 17:00) + Custom Time */}
      <div>
        <label className="block font-semibold text-gray-700 mb-1">
          Reminder Time <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-wrap gap-1 mb-2">
          {QUICK_TIMES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => update({ reminderTime: t })}
              className={`px-2 py-1 rounded-lg border text-[11px] font-mono cursor-pointer ${
                reminder.reminderTime === t
                  ? 'bg-[#31747d] text-white border-[#31747d]'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-[#31747d]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          type="time"
          value={reminder.reminderTime || ''}
          onChange={(e) => update({ reminderTime: e.target.value })}
          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:border-[#31747d] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-gray-700 mb-1">Reminder Action</label>
          <select
            value={reminder.reminderAction || 'Follow Up'}
            onChange={(e) => update({ reminderAction: e.target.value })}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:border-[#31747d] focus:outline-none"
          >
            {ACTIONS.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Priority</label>
          <select
            value={reminder.reminderPriority || 'Medium'}
            onChange={(e) => update({ reminderPriority: e.target.value })}
            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:border-[#31747d] focus:outline-none"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Assignment */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="assignMode"
              checked={reminder.assignMode !== 'other'}
              onChange={() => update({ assignMode: 'owner', assignedUserId: ownerUserId })}
              className="accent-[#31747d]"
            />
            <span className="font-semibold text-gray-700">Assign to Owner</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="assignMode"
              checked={reminder.assignMode === 'other'}
              onChange={() => update({ assignMode: 'other' })}
              className="accent-[#31747d]"
            />
            <span className="font-semibold text-gray-700">Assign to Other User</span>
          </label>
        </div>

        {reminder.assignMode === 'other' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="sm:col-span-2">
              <SearchableSelect
                label="User"
                labelClassName="block text-[11px] font-semibold text-gray-600 mb-1"
                options={userSelectOptions}
                value={reminder.assignedUserId || ''}
                onChange={(v) => update({ assignedUserId: v })}
                placeholder="Select user..."
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">Type / Group</label>
              <input
                type="text"
                value={reminder.assignedGroup || ''}
                onChange={(e) => update({ assignedGroup: e.target.value, assignedToType: 'user' })}
                placeholder="e.g. Sales"
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:border-[#31747d] focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>

      <div>
        <label className="block font-semibold text-gray-700 mb-1">Reminder Note</label>
        <input
          type="text"
          value={reminder.reminderNote || ''}
          onChange={(e) => update({ reminderNote: e.target.value })}
          placeholder="Optional reminder note..."
          className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:border-[#31747d] focus:outline-none"
        />
      </div>
    </div>
  );
};

export default ReminderForm;
