const CATEGORY_LABELS = {
  feedback: 'Feedback',
  general: 'General Remark',
  'call-log': 'Call Log',
  mail: 'Email',
  system: 'System'
};

export const formatRemarkCategory = (cat) => CATEGORY_LABELS[cat] || cat || 'Remark';

export const formatRemarkTimestamp = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  return `${datePart} | ${timePart}`;
};

export const getQuickReminderDate = (preset) => {
  const d = new Date();
  if (preset === 'tomorrow') d.setDate(d.getDate() + 1);
  else if (preset === 'next_week') d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
};
