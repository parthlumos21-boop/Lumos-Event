import { format12HourTime } from '../../../../../utils/timeFormat';

/**
 * Format timestamp as "23 Oct 2026, 01:56 pm"
 */
export const formatActivityTimestamp = (dStr) => {
  if (!dStr) return 'Not Available';
  const d = new Date(dStr);
  if (isNaN(d.getTime())) return 'Not Available';

  const datePart = d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const timePart = format12HourTime(d).toLowerCase();
  return `${datePart}, ${timePart}`;
};

export const splitActivitiesByTab = (activities = []) => {
  const recent = [];
  const system = [];

  for (const act of activities) {
    if (act?.tab === 'system') {
      system.push(act);
    } else {
      recent.push(act);
    }
  }

  return { recent, system };
};
