export const DATE_PRESETS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: 'this_week', label: 'This Week' },
  { value: 'last_week', label: 'Last Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' }
];

function formatYmd(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function resolveDatePreset(preset) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (preset === 'today') {
    const s = formatYmd(today);
    return { from: s, to: s, preset };
  }
  if (preset === 'yesterday') {
    const y = new Date(today);
    y.setDate(y.getDate() - 1);
    const s = formatYmd(y);
    return { from: s, to: s, preset };
  }
  if (preset === 'this_week') {
    const day = today.getDay();
    const diff = day === 0 ? 6 : day - 1;
    const start = new Date(today);
    start.setDate(today.getDate() - diff);
    return { from: formatYmd(start), to: formatYmd(today), preset };
  }
  if (preset === 'last_week') {
    const day = today.getDay();
    const diff = day === 0 ? 6 : day - 1;
    const thisStart = new Date(today);
    thisStart.setDate(today.getDate() - diff);
    const lastEnd = new Date(thisStart);
    lastEnd.setDate(thisStart.getDate() - 1);
    const lastStart = new Date(lastEnd);
    lastStart.setDate(lastEnd.getDate() - 6);
    return { from: formatYmd(lastStart), to: formatYmd(lastEnd), preset };
  }
  if (preset === 'this_month') {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    return { from: formatYmd(start), to: formatYmd(today), preset };
  }
  if (preset === 'last_month') {
    const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const end = new Date(today.getFullYear(), today.getMonth(), 0);
    return { from: formatYmd(start), to: formatYmd(end), preset };
  }
  return { from: '', to: '', preset: 'custom' };
}

export function countActiveFilters(filters = {}, config = []) {
  let count = 0;
  for (const group of config) {
    for (const field of group.fields || []) {
      const val = filters[field.key];
      if (!val) continue;
      if (field.type === 'multi-select') {
        if (Array.isArray(val)) count += val.length;
      } else if (field.type === 'numeric-range' || field.type === 'date-range') {
        if (val.min !== '' && val.min !== undefined) count += 1;
        if (val.max !== '' && val.max !== undefined) count += 1;
        if (val.from) count += 1;
        if (val.to) count += 1;
      } else if (typeof val === 'string' && val.trim() !== '') {
        count += 1;
      }
    }
  }
  return count;
}

export function buildFilterChips(filters = {}, config = [], facets = {}) {
  const chips = [];
  for (const group of config) {
    for (const field of group.fields || []) {
      const val = filters[field.key];
      if (!val) continue;

      if (field.type === 'multi-select' && Array.isArray(val) && val.length > 0) {
        const optionList = field.options || (field.facetKey ? facets[field.facetKey] : []) || [];
        val.forEach((v) => {
          const matched = optionList.find((o) => (typeof o === 'string' ? o : o.value) === v);
          const display = matched ? (typeof matched === 'string' ? matched : matched.label) : v;
          chips.push({
            id: `${field.key}:${v}`,
            key: field.key,
            type: field.type,
            value: v,
            label: `${field.label}: ${display}`
          });
        });
      } else if (field.type === 'availability' && typeof val === 'string' && val) {
        const matched = (field.options || []).find((o) => o.value === val);
        chips.push({
          id: `${field.key}:${val}`,
          key: field.key,
          type: field.type,
          value: val,
          label: `${field.label}: ${matched ? matched.label : val}`
        });
      } else if (field.type === 'text' && typeof val === 'string' && val.trim()) {
        chips.push({
          id: `${field.key}:text`,
          key: field.key,
          type: field.type,
          value: val,
          label: `${field.label}: "${val.trim()}"`
        });
      } else if (field.type === 'numeric-range') {
        const hasMin = val.min !== '' && val.min !== undefined;
        const hasMax = val.max !== '' && val.max !== undefined;
        if (hasMin || hasMax) {
          const text = hasMin && hasMax ? `${val.min} – ${val.max}` : hasMin ? `≥ ${val.min}` : `≤ ${val.max}`;
          chips.push({
            id: `${field.key}:range`,
            key: field.key,
            type: field.type,
            label: `${field.label}: ${text}`
          });
        }
      } else if (field.type === 'date-range') {
        if (val.from || val.to) {
          const text = val.from && val.to ? `${val.from} to ${val.to}` : val.from ? `From ${val.from}` : `Until ${val.to}`;
          chips.push({
            id: `${field.key}:date`,
            key: field.key,
            type: field.type,
            label: `${field.label}: ${text}`
          });
        }
      }
    }
  }
  return chips;
}

export function removeFilterChip(filters = {}, chip) {
  const next = { ...filters };
  if (chip.type === 'multi-select') {
    const arr = Array.isArray(next[chip.key]) ? next[chip.key].filter((v) => v !== chip.value) : [];
    if (arr.length > 0) next[chip.key] = arr;
    else delete next[chip.key];
  } else {
    delete next[chip.key];
  }
  return next;
}

export function serializeFiltersToParams(filters = {}, config = []) {
  const params = {};
  for (const group of config) {
    for (const field of group.fields || []) {
      const val = filters[field.key];
      if (!val) continue;

      if (field.type === 'multi-select' && Array.isArray(val) && val.length > 0) {
        params[field.paramName || field.key] = val.join(',');
      } else if (field.type === 'numeric-range') {
        if (val.min !== '' && val.min !== undefined) params[field.minParam] = Number(val.min);
        if (val.max !== '' && val.max !== undefined) params[field.maxParam] = Number(val.max);
      } else if (field.type === 'date-range') {
        if (val.from) params[field.fromParam] = val.from;
        if (val.to) params[field.toParam] = val.to;
      } else if (typeof val === 'string' && val.trim() !== '') {
        params[field.paramName || field.key] = val.trim();
      }
    }
  }
  return params;
}
