import React from 'react';
import { MessageSquare, History } from 'lucide-react';

export const ActivityTabs = ({
  activeTab,
  onTabChange,
  recentCount = 0,
  systemCount = 0
}) => {
  return (
    <div className="activity-tabs" role="tablist" aria-label="Activity Updates Tabs">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'recent'}
        onClick={() => onTabChange('recent')}
        className={`activity-tab-btn ${activeTab === 'recent' ? 'is-active' : ''}`}
      >
        <MessageSquare size={13} />
        <span>Recent Updates ({recentCount})</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'system'}
        onClick={() => onTabChange('system')}
        className={`activity-tab-btn ${activeTab === 'system' ? 'is-active' : ''}`}
      >
        <History size={13} />
        <span>System Updates ({systemCount})</span>
      </button>
    </div>
  );
};

export default ActivityTabs;
