import React from 'react';
import { Clock } from 'lucide-react';
import { calculateCallDuration } from '../utils/callDuration';

const QUICK_TIMES = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

export const CallLogForm = ({
  content,
  startTime,
  endTime,
  allowOvernight,
  onContentChange,
  onStartTimeChange,
  onEndTimeChange,
  onOvernightChange
}) => {
  const duration = calculateCallDuration(startTime, endTime, allowOvernight);

  return (
    <div className="space-y-3 text-xs">
      <div>
        <label className="block font-semibold text-gray-700 mb-1.5">
          Remark Details <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={3}
          value={content}
          onChange={(e) => onContentChange(e.target.value)}
          placeholder="Summary of the call discussion..."
          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 focus:bg-white focus:border-[#31747d] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            Start Time <span className="text-red-500">*</span>
          </label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => onStartTimeChange(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
          <div className="flex flex-wrap gap-1 mt-1.5">
            {QUICK_TIMES.slice(0, 4).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onStartTimeChange(t)}
                className="px-1.5 py-0.5 rounded border border-gray-200 bg-white text-[10px] font-mono text-gray-600 hover:border-[#31747d] cursor-pointer"
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">
            End Time <span className="text-red-500">*</span>
          </label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => onEndTimeChange(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-[#31747d] focus:outline-none"
          />
          <div className="flex flex-wrap gap-1 mt-1.5">
            {QUICK_TIMES.slice(4).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onEndTimeChange(t)}
                className="px-1.5 py-0.5 rounded border border-gray-200 bg-white text-[10px] font-mono text-gray-600 hover:border-[#31747d] cursor-pointer"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#31747d]/5 border border-[#31747d]/20">
        <div className="inline-flex items-center gap-1.5 text-[#31747d] font-semibold">
          <Clock size={14} />
          <span>Call Duration: {duration.valid ? duration.label : '-'}</span>
        </div>

        <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] text-gray-600">
          <input
            type="checkbox"
            checked={allowOvernight}
            onChange={(e) => onOvernightChange(e.target.checked)}
            className="accent-[#31747d] rounded"
          />
          <span>Overnight call</span>
        </label>
      </div>
    </div>
  );
};

export default CallLogForm;
