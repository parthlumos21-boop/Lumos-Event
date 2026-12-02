/**
 * Server-side allowlist of exportable fields from the `lumos_event` (Guest) collection.
 * Strictly maps to the exact 24 fields in backend/models/Guest.js.
 */

const formatPhone = (raw) => {
  if (!raw) return '-';
  const clean = String(raw).trim();
  if (clean === '-' || clean === '') return '-';
  return clean.startsWith('+91') ? clean : `+91 ${clean}`;
};

const formatDateValue = (dStr, dateFormat = 'DD/MM/YYYY') => {
  if (!dStr) return '-';
  const d = new Date(dStr);
  if (isNaN(d.getTime())) return '-';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();

  switch (dateFormat) {
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'MM/DD/YYYY':
      return `${month}/${day}/${year}`;
    case 'DD/MM/YYYY':
    default:
      return `${day}/${month}/${year}`;
  }
};

const GUEST_EXPORT_COLUMNS = [
  // Event
  {
    key: 'event.name',
    header: 'Event Name',
    group: 'Event',
    mongoPath: 'event.name',
    align: 'left',
    weight: 1.5,
    minWidth: 16,
    getValue: (row) => row.event?.name || '-'
  },
  {
    key: 'event.type',
    header: 'Event Type',
    group: 'Event',
    mongoPath: 'event.type',
    align: 'left',
    weight: 1.1,
    minWidth: 13,
    getValue: (row) => row.event?.type || '-'
  },
  {
    key: 'event.eventDate',
    header: 'Event Date',
    group: 'Event',
    mongoPath: 'event.eventDate',
    align: 'center',
    weight: 1.0,
    minWidth: 12,
    getValue: (row, opts) => formatDateValue(row.event?.eventDate, opts?.dateFormat)
  },

  // Guest
  {
    key: 'guest.name',
    header: 'Guest Name',
    group: 'Guest',
    mongoPath: 'guest.name',
    align: 'left',
    weight: 1.5,
    minWidth: 16,
    getValue: (row) => row.guest?.name || '-'
  },
  {
    key: 'guest.phone',
    header: 'Contact Number',
    group: 'Guest',
    mongoPath: 'guest.phone',
    align: 'left',
    weight: 1.3,
    minWidth: 15,
    getValue: (row) => formatPhone(row.guest?.phone)
  },
  {
    key: 'guest.email',
    header: 'Email',
    group: 'Guest',
    mongoPath: 'guest.email',
    align: 'left',
    weight: 1.8,
    minWidth: 20,
    getValue: (row) => row.guest?.email || '-'
  },
  {
    key: 'guest.company',
    header: 'Company',
    group: 'Guest',
    mongoPath: 'guest.company',
    align: 'left',
    weight: 1.4,
    minWidth: 15,
    getValue: (row) => row.guest?.company || '-'
  },

  // Relationship
  {
    key: 'relationship',
    header: 'Relationship',
    group: 'Relationship',
    mongoPath: 'relationship',
    align: 'left',
    weight: 1.1,
    minWidth: 13,
    getValue: (row) => row.relationship || '-'
  },
  {
    key: 'interests',
    header: 'Interests',
    group: 'Relationship',
    mongoPath: 'interests',
    align: 'left',
    weight: 1.6,
    minWidth: 18,
    getValue: (row) => (Array.isArray(row.interests) && row.interests.length > 0 ? row.interests.join(', ') : '-')
  },

  // Follow-up
  {
    key: 'followUp.required',
    header: 'Follow-up Required',
    group: 'Follow-up',
    mongoPath: 'followUp.required',
    align: 'center',
    weight: 1.0,
    minWidth: 12,
    getValue: (row) => (row.followUp?.required ? 'Yes' : 'No')
  },
  {
    key: 'followUp.preferredMethod',
    header: 'Preferred Method',
    group: 'Follow-up',
    mongoPath: 'followUp.preferredMethod',
    align: 'left',
    weight: 1.2,
    minWidth: 14,
    getValue: (row) => row.followUp?.preferredMethod || '-'
  },

  // Feedback
  {
    key: 'feedback.rating',
    header: 'Experience Rating',
    group: 'Feedback',
    mongoPath: 'feedback.rating',
    align: 'center',
    weight: 0.9,
    minWidth: 12,
    getValue: (row) => (row.feedback?.rating ? `${row.feedback.rating} ★` : 'N/A')
  },
  {
    key: 'feedback.staffRating',
    header: 'Staff Rating',
    group: 'Feedback',
    mongoPath: 'feedback.staffRating',
    align: 'center',
    weight: 0.9,
    minWidth: 11,
    getValue: (row) => (row.feedback?.staffRating ? `${row.feedback.staffRating} ★` : 'N/A')
  },
  {
    key: 'feedback.feedbackType',
    header: 'Feedback Type',
    group: 'Feedback',
    mongoPath: 'feedback.feedbackType',
    align: 'left',
    weight: 1.1,
    minWidth: 13,
    getValue: (row) => row.feedback?.feedbackType || '-'
  },
  {
    key: 'feedback.liked',
    header: 'Liked',
    group: 'Feedback',
    mongoPath: 'feedback.liked',
    align: 'left',
    weight: 1.5,
    minWidth: 16,
    getValue: (row) => (Array.isArray(row.feedback?.liked) && row.feedback.liked.length > 0 ? row.feedback.liked.join(', ') : '-')
  },
  {
    key: 'feedback.comments',
    header: 'Comments',
    group: 'Feedback',
    mongoPath: 'feedback.comments',
    align: 'left',
    weight: 2.0,
    minWidth: 20,
    getValue: (row) => row.feedback?.comments || '-'
  },

  // Created By
  {
    key: 'createdBy.name',
    header: 'Created By Name',
    group: 'Created By',
    mongoPath: 'createdBy.name',
    align: 'left',
    weight: 1.2,
    minWidth: 14,
    getValue: (row) => row.createdBy?.name || 'Admin'
  },
  {
    key: 'createdBy.email',
    header: 'Created By Email',
    group: 'Created By',
    mongoPath: 'createdBy.email',
    align: 'left',
    weight: 1.6,
    minWidth: 18,
    getValue: (row) => row.createdBy?.email || '-'
  },
  {
    key: 'createdBy.role',
    header: 'Created By Role',
    group: 'Created By',
    mongoPath: 'createdBy.role',
    align: 'center',
    weight: 0.9,
    minWidth: 11,
    getValue: (row) => row.createdBy?.role || '-'
  },

  // Updated By
  {
    key: 'updatedBy.name',
    header: 'Updated By Name',
    group: 'Updated By',
    mongoPath: 'updatedBy.name',
    align: 'left',
    weight: 1.2,
    minWidth: 14,
    getValue: (row) => row.updatedBy?.name || '-'
  },
  {
    key: 'updatedBy.email',
    header: 'Updated By Email',
    group: 'Updated By',
    mongoPath: 'updatedBy.email',
    align: 'left',
    weight: 1.6,
    minWidth: 18,
    getValue: (row) => row.updatedBy?.email || '-'
  },
  {
    key: 'updatedBy.role',
    header: 'Updated By Role',
    group: 'Updated By',
    mongoPath: 'updatedBy.role',
    align: 'center',
    weight: 0.9,
    minWidth: 11,
    getValue: (row) => row.updatedBy?.role || '-'
  },

  // System
  {
    key: 'createdAt',
    header: 'Created Date',
    group: 'System',
    mongoPath: 'createdAt',
    align: 'center',
    weight: 1.0,
    minWidth: 12,
    getValue: (row, opts) => formatDateValue(row.createdAt, opts?.dateFormat)
  },
  {
    key: 'updatedAt',
    header: 'Updated Date',
    group: 'System',
    mongoPath: 'updatedAt',
    align: 'center',
    weight: 1.0,
    minWidth: 12,
    getValue: (row, opts) => formatDateValue(row.updatedAt, opts?.dateFormat)
  }
];

const COLUMN_MAP = new Map(GUEST_EXPORT_COLUMNS.map((col) => [col.key, col]));

const DEFAULT_EXPORT_KEYS = [
  'guest.name',
  'guest.company',
  'guest.phone',
  'guest.email',
  'relationship',
  'interests',
  'feedback.rating',
  'feedback.staffRating',
  'createdBy.name',
  'createdAt'
];

/**
 * Resolve & deduplicate requested column keys against the allowlist, preserving order.
 */
function resolveExportColumns(requestedKeys) {
  const keys = Array.isArray(requestedKeys) && requestedKeys.length > 0 ? requestedKeys : DEFAULT_EXPORT_KEYS;
  const seen = new Set();
  const resolved = [];

  for (const rawKey of keys) {
    const key = String(rawKey || '').trim();
    if (!seen.has(key) && COLUMN_MAP.has(key)) {
      seen.add(key);
      resolved.push(COLUMN_MAP.get(key));
    }
  }

  return resolved;
}

/**
 * Build MongoDB .select() projection object from resolved columns.
 */
function buildMongoProjection(columns) {
  const projection = { createdAt: 1 };
  for (const col of columns) {
    projection[col.mongoPath] = 1;
  }
  return projection;
}

module.exports = {
  GUEST_EXPORT_COLUMNS,
  DEFAULT_EXPORT_KEYS,
  resolveExportColumns,
  buildMongoProjection,
  formatDateValue
};
