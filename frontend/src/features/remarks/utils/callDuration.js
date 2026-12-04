export const calculateCallDuration = (startTime, endTime, allowOvernight = false) => {
  if (!startTime || !endTime) return { valid: false, minutes: 0, label: '-', error: 'Start and end time are required.' };

  const [sh, sm] = String(startTime).split(':').map(Number);
  const [eh, em] = String(endTime).split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) {
    return { valid: false, minutes: 0, label: '-', error: 'Invalid time format.' };
  }

  const startMins = sh * 60 + sm;
  const endMins = eh * 60 + em;
  if (endMins === startMins) {
    return { valid: false, minutes: 0, label: '-', error: 'End time must differ from start time.' };
  }

  let diff = endMins - startMins;
  if (diff < 0) {
    if (!allowOvernight) {
      return { valid: false, minutes: 0, label: '-', error: 'End time must be after start time (enable overnight for next-day calls).' };
    }
    diff = 24 * 60 - startMins + endMins;
  }

  const hrs = Math.floor(diff / 60);
  const mins = diff % 60;
  const label = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  return { valid: true, minutes: diff, label, error: '' };
};
