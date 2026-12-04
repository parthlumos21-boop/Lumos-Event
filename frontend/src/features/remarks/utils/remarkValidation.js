import { calculateCallDuration } from './callDuration';

export const validateRemarkPayload = ({ category, content, startTime, endTime, allowOvernight, reminder }) => {
  const trimmed = String(content || '').trim();
  if (!trimmed) {
    return category === 'feedback' ? 'Feedback cannot be empty.' : 'Remark details cannot be empty.';
  }

  if (category === 'call-log') {
    const dur = calculateCallDuration(startTime, endTime, allowOvernight);
    if (!dur.valid) return dur.error;
  }

  if (category === 'general' && reminder?.enabled) {
    if (!reminder.reminderDate) return 'Reminder date is required when Follow-Up is enabled.';
    if (!reminder.reminderTime) return 'Reminder time is required when Follow-Up is enabled.';
  }

  return '';
};
