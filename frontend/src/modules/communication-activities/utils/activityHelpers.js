export const CATEGORY_OPTIONS = [
  { value: '', label: 'All Categories' },
  { value: 'call-log', label: 'Call Log' },
  { value: 'general', label: 'General' },
  { value: 'feedback', label: 'Feedback' },
  { value: 'demo', label: 'Demo' }
];

export const ENTITY_OPTIONS = [
  { value: '', label: 'All Entities' },
  { value: 'account', label: 'Account' },
  { value: 'deal', label: 'Deal' }
];

export const CATEGORY_BADGE = {
  'call-log': 'bg-[#E9F0F0] text-[#31747d] border-[#31747d]/25',
  general: 'bg-gray-100 text-gray-700 border-gray-200',
  feedback: 'bg-amber-50 text-amber-800 border-amber-200',
  demo: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

export function groupActivitiesByDate(items = []) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const today = [];
  const older = [];
  for (const item of items) {
    const dayStr = new Date(item.createdAt).toISOString().slice(0, 10);
    if (dayStr === todayStr) today.push(item);
    else older.push(item);
  }
  return { today, older };
}
