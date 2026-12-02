import React from 'react';
import { formatActivityTimestamp } from './activityHelpers';

export const ActivityItem = ({ item, isSystem = false }) => {
  if (!item) return null;

  const userName = item.createdByName || 'Staff User';
  const timestamp = formatActivityTimestamp(item.createdAt);

  return (
    <div className={`activity-item ${isSystem ? 'activity-item--system' : ''}`}>
      {isSystem && <span className="activity-timeline-dot" aria-hidden="true" />}

      <div className="activity-item-body">
        <div className="activity-item-meta">
          <span className="activity-item-user">{userName}</span>
          <span className="activity-item-time">{timestamp}</span>
        </div>

        {isSystem && item.title && (
          <p className="activity-item-title">{item.title}</p>
        )}

        {!isSystem && item.tab && item.tab !== 'general' && (
          <span className="activity-item-badge">{item.tab}</span>
        )}

        <p className="activity-item-text">
          {item.notes || item.title || 'No description provided.'}
        </p>

        {item.followUpDate && (
          <p className="activity-item-followup">
            Follow-up: {formatActivityTimestamp(item.followUpDate)} • {item.followUpStatus || 'Pending'}
            {item.assignedTo ? ` • Assigned: ${item.assignedTo}` : ''}
          </p>
        )}
      </div>
    </div>
  );
};

export default ActivityItem;
