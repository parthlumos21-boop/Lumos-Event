import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Clock } from 'lucide-react';
import { format12HourTime } from '../../utils/timeFormat';

const HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES_60 = Array.from({ length: 60 }, (_, i) => i);
const PERIODS = ['AM', 'PM'];

const parse24HourTime = (timeStr) => {
  if (!timeStr || typeof timeStr !== 'string' || !timeStr.includes(':')) {
    return { hour12: 11, minute: 0, period: 'AM' };
  }
  const [hRaw, mRaw] = timeStr.split(':');
  const h24 = Math.min(23, Math.max(0, parseInt(hRaw, 10) || 0));
  const minute = Math.min(59, Math.max(0, parseInt(mRaw, 10) || 0));
  const period = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = h24 % 12 || 12;
  return { hour12, minute, period };
};

const to24HourTime = (hour12, minute, period) => {
  let h24 = hour12 % 12;
  if (period === 'PM') h24 += 12;
  return `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
};

/**
 * Reusable lightweight 12-hour interactive time picker that emits 'HH:mm' 24-hour strings.
 */
export const TimePicker = ({
  value = '',
  onChange,
  required = false,
  disabled = false,
  className = '',
  placeholder = 'Select time'
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const { hour12, minute, period } = useMemo(() => parse24HourTime(value), [value]);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (nextHour, nextMinute, nextPeriod) => {
    onChange?.(to24HourTime(nextHour, nextMinute, nextPeriod));
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Hidden input preserves native form validation when required */}
      {required && (
        <input
          type="text"
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value || ''}
          onChange={() => {}}
          className="sr-only"
        />
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-mono text-gray-800 hover:bg-white focus:bg-white focus:border-[#007788] focus:outline-none transition-all flex items-center justify-between gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span className={value ? 'text-gray-800' : 'text-gray-400'}>
          {value ? format12HourTime(value) : placeholder}
        </span>
        <Clock size={14} className="text-[#007788] shrink-0" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Select time"
          className="absolute left-0 right-0 sm:right-auto sm:w-64 mt-1.5 bg-white border border-gray-200 rounded-2xl shadow-xl z-50 p-3 font-sans"
        >
          <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400 pb-1.5 border-b border-gray-100">
            <span>Hr</span>
            <span>Min</span>
            <span>AM/PM</span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-2">
            {/* Hours */}
            <div className="max-h-44 overflow-y-auto space-y-0.5 pr-0.5">
              {HOURS_12.map((h) => {
                const active = h === hour12;
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => handleSelect(h, minute, period)}
                    className={`w-full py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#007788] text-white font-bold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {String(h).padStart(2, '0')}
                  </button>
                );
              })}
            </div>

            {/* Minutes */}
            <div className="max-h-44 overflow-y-auto space-y-0.5 pr-0.5">
              {MINUTES_60.map((m) => {
                const active = m === minute;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSelect(hour12, m, period)}
                    className={`w-full py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#007788] text-white font-bold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {String(m).padStart(2, '0')}
                  </button>
                );
              })}
            </div>

            {/* AM / PM */}
            <div className="space-y-1">
              {PERIODS.map((p) => {
                const active = p === period;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleSelect(hour12, minute, p)}
                    className={`w-full py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#007788] text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 mt-2 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[11px] font-mono font-semibold text-gray-600">
              {format12HourTime(to24HourTime(hour12, minute, period))}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3 py-1 rounded-lg bg-[#007788] text-white text-[11px] font-semibold hover:bg-[#006675] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimePicker;
