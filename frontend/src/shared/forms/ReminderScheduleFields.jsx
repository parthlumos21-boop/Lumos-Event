import React, { useMemo } from 'react';
import { getNextFiveDayPresets, TIME_PRESET_SLOTS } from '../utilities/reminderSchedule';

export const ReminderScheduleFields = ({
  ownerLabel = 'Account Owner',
  hideToggleCheckbox = false,
  addReminder,
  onAddReminderChange,
  reminderTiming,
  onReminderTimingChange,
  reminderDatePreset,
  onReminderDatePresetChange,
  customDate,
  onCustomDateChange,
  reminderTimeSlot,
  onReminderTimeSlotChange,
  customTime,
  onCustomTimeChange,
  message,
  onMessageChange
}) => {
  const dayPresets = useMemo(() => getNextFiveDayPresets(), []);

  return (
    <div className="space-y-3">
      {!hideToggleCheckbox && (
        <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={addReminder}
            onChange={(e) => onAddReminderChange?.(e.target.checked)}
            className="rounded border-gray-300 text-[#31747d] focus:ring-[#31747d]"
          />
          <span className="font-semibold text-gray-800">
            Add a reminder to new {ownerLabel}?
          </span>
        </label>
      )}

      {addReminder && (
        <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-3">
          <div>
            <span className="block font-semibold text-gray-700 mb-1.5">Reminder Timing</span>
            <div className="flex items-center gap-4">
              {['Now', 'Different Time'].map((opt) => (
                <label key={opt} className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name={`reminderTiming-${ownerLabel}`}
                    value={opt}
                    checked={reminderTiming === opt}
                    onChange={() => onReminderTimingChange?.(opt)}
                    className="text-[#31747d] focus:ring-[#31747d]"
                  />
                  <span className="text-gray-700 font-medium">{opt}</span>
                </label>
              ))}
            </div>
          </div>

          {reminderTiming === 'Different Time' && (
            <>
              <div>
                <span className="block font-semibold text-gray-700 mb-1.5">Select Date</span>
                <div className="flex flex-wrap gap-1.5">
                  {dayPresets.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => onReminderDatePresetChange?.(d.value)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                        reminderDatePreset === d.value
                          ? 'bg-[#31747d] text-white border-[#31747d]'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-[#31747d]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onReminderDatePresetChange?.('Other')}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                      reminderDatePreset === 'Other'
                        ? 'bg-[#31747d] text-white border-[#31747d]'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-[#31747d]'
                    }`}
                  >
                    Other
                  </button>
                </div>
                {reminderDatePreset === 'Other' && (
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => onCustomDateChange?.(e.target.value)}
                    className="mt-2 w-full sm:w-52 h-8 px-2.5 border border-gray-200 rounded-md bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
                  />
                )}
              </div>

              <div>
                <span className="block font-semibold text-gray-700 mb-1.5">Select Time</span>
                <div className="flex flex-wrap gap-1.5">
                  {TIME_PRESET_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => onReminderTimeSlotChange?.(slot)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-mono font-medium cursor-pointer transition-colors ${
                        reminderTimeSlot === slot
                          ? 'bg-[#31747d] text-white border-[#31747d]'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-[#31747d]'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onReminderTimeSlotChange?.('Other')}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-medium cursor-pointer transition-colors ${
                      reminderTimeSlot === 'Other'
                        ? 'bg-[#31747d] text-white border-[#31747d]'
                        : 'bg-white text-gray-700 border-gray-200 hover:border-[#31747d]'
                    }`}
                  >
                    Other
                  </button>
                </div>
                {reminderTimeSlot === 'Other' && (
                  <input
                    type="time"
                    value={customTime}
                    onChange={(e) => onCustomTimeChange?.(e.target.value)}
                    className="mt-2 w-full sm:w-44 h-8 px-2.5 border border-gray-200 rounded-md bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
                  />
                )}
              </div>
            </>
          )}

          <div>
            <label className="block font-semibold text-gray-700 mb-1">Reminder Message</label>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => onMessageChange?.(e.target.value)}
              placeholder="Reminder message for the new owner..."
              className="w-full p-2 border border-gray-200 rounded-md bg-white text-gray-800 focus:border-[#31747d] focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ReminderScheduleFields;
