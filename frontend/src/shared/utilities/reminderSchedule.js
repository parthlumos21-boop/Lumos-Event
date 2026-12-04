const pad2 = (n) => String(n).padStart(2, '0');

export const toLocalDateString = (date = new Date()) =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

export const getNextFiveDayPresets = () => {
  const presets = [];
  const today = new Date();
  for (let i = 0; i < 5; i += 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const value = toLocalDateString(d);
    const label =
      i === 0
        ? 'Today'
        : i === 1
          ? 'Tomorrow'
          : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    presets.push({ value, label });
  }
  return presets;
};

export const TIME_PRESET_SLOTS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00'
];

export const formatLocalIsoWithOffset = (dateStr, timeStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const [hh, mm] = timeStr.split(':').map(Number);
  const local = new Date(y, (m || 1) - 1, d || 1, hh || 9, mm || 0, 0);
  const offsetMin = -local.getTimezoneOffset();
  const sign = offsetMin >= 0 ? '+' : '-';
  const absMin = Math.abs(offsetMin);
  const offH = pad2(Math.floor(absMin / 60));
  const offM = pad2(absMin % 60);
  return `${dateStr}T${pad2(hh || 9)}:${pad2(mm || 0)}:00${sign}${offH}:${offM}`;
};

export const buildReminderPayload = ({
  addReminder,
  reminderTiming,
  reminderDatePreset,
  customDate,
  reminderTimeSlot,
  customTime,
  message
}) => {
  if (!addReminder) {
    return { addReminder: false };
  }

  if (reminderTiming === 'Now') {
    const now = new Date();
    const dateStr = toLocalDateString(now);
    const timeStr = `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
    return {
      addReminder: true,
      reminderTiming: 'Now',
      reminderDate: dateStr,
      reminderTime: timeStr,
      remindAt: formatLocalIsoWithOffset(dateStr, timeStr),
      message: message?.trim() || undefined
    };
  }

  const effectiveDate = reminderDatePreset === 'Other' ? customDate : reminderDatePreset;
  const effectiveTime = reminderTimeSlot === 'Other' ? customTime : reminderTimeSlot;

  return {
    addReminder: true,
    reminderTiming: 'Different Time',
    reminderDate: effectiveDate,
    reminderTime: effectiveTime,
    remindAt: effectiveDate ? formatLocalIsoWithOffset(effectiveDate, effectiveTime || '10:00') : undefined,
    message: message?.trim() || undefined
  };
};
