import { format12HourTime } from '../../../../utils/timeFormat';

export const safeText = (val) => {
  if (val === undefined || val === null) return 'Not Available';
  const str = String(val).trim();
  return str === '' || str === '-' ? 'Not Available' : str;
};

export const stripHash = (val) => {
  if (val === undefined || val === null) return 'Not Available';
  const cleaned = String(val).replace(/^#+/, '').trim();
  return cleaned || 'Not Available';
};

export const formatDateOnly = (dStr) => {
  if (!dStr) return 'Not Available';
  const d = new Date(dStr);
  if (isNaN(d.getTime())) return 'Not Available';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (dStr) => {
  if (!dStr) return 'Not Available';
  const d = new Date(dStr);
  if (isNaN(d.getTime())) return 'Not Available';
  const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const timePart = format12HourTime(d);
  return `${datePart} at ${timePart}`;
};

export const calculateAgeing = (createdAt) => {
  if (!createdAt) return '0 days';
  const d = new Date(createdAt);
  if (isNaN(d.getTime())) return '0 days';
  const days = Math.max(0, Math.floor((Date.now() - d.getTime()) / 86400000));
  return `${days} ${days === 1 ? 'day' : 'days'}`;
};

export const formatCurrencyDisplay = (val) => {
  if (val === undefined || val === null || val === '') return 'Not Available';
  const num = Number(val);
  if (isNaN(num)) return 'Not Available';
  return `₹${num.toLocaleString('en-IN')}`;
};
