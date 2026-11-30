export const GUEST_EXPORT_FIELDS = [
  // Event
  { key: 'event.name', label: 'Event Name', group: 'Event' },
  { key: 'event.type', label: 'Event Type', group: 'Event' },
  { key: 'event.eventDate', label: 'Event Date', group: 'Event' },

  // Guest
  { key: 'guest.name', label: 'Guest Name', group: 'Guest' },
  { key: 'guest.phone', label: 'Contact Number', group: 'Guest' },
  { key: 'guest.email', label: 'Email', group: 'Guest' },
  { key: 'guest.company', label: 'Company', group: 'Guest' },

  // Relationship
  { key: 'relationship', label: 'Relationship', group: 'Relationship' },
  { key: 'interests', label: 'Interests', group: 'Relationship' },

  // Follow-up
  { key: 'followUp.required', label: 'Follow-up Required', group: 'Follow-up' },
  { key: 'followUp.preferredMethod', label: 'Preferred Method', group: 'Follow-up' },

  // Feedback
  { key: 'feedback.rating', label: 'Experience Rating', group: 'Feedback' },
  { key: 'feedback.staffRating', label: 'Staff Rating', group: 'Feedback' },
  { key: 'feedback.feedbackType', label: 'Feedback Type', group: 'Feedback' },
  { key: 'feedback.liked', label: 'Liked', group: 'Feedback' },
  { key: 'feedback.comments', label: 'Comments', group: 'Feedback' },

  // Created By
  { key: 'createdBy.name', label: 'Created By Name', group: 'Created By' },
  { key: 'createdBy.email', label: 'Created By Email', group: 'Created By' },
  { key: 'createdBy.role', label: 'Created By Role', group: 'Created By' },

  // Updated By
  { key: 'updatedBy.name', label: 'Updated By Name', group: 'Updated By' },
  { key: 'updatedBy.email', label: 'Updated By Email', group: 'Updated By' },
  { key: 'updatedBy.role', label: 'Updated By Role', group: 'Updated By' },

  // System
  { key: 'createdAt', label: 'Created Date', group: 'System' },
  { key: 'updatedAt', label: 'Updated Date', group: 'System' }
];

export const DEFAULT_GUEST_EXPORT_KEYS = [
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

export const INITIAL_GUEST_EXPORT_FILTERS = {
  eventDateFrom: '',
  eventDateTo: '',
  eventType: '',
  guestName: '',
  company: '',
  phone: '',
  relationship: '',
  interests: [],
  rating: '',
  staffRating: '',
  followUpRequired: '',
  preferredMethod: '',
  addedBy: ''
};
