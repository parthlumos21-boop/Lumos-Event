import React, { useState } from 'react';
import { History, MessageSquare } from 'lucide-react';
import useAccountRemarks from '../hooks/useAccountRemarks';
import useDealRemarks from '../hooks/useDealRemarks';
import reminderApi from '../services/reminderApi';
import RecentUpdates from './RecentUpdates';
import SystemHistory from './SystemHistory';

export const ActivityTimeline = ({
  entityType = 'account',
  entityId,
  systemActivities = [],
  refreshKey = 0,
  initialLimit = 3,
  onReminderCompleted
}) => {
  const [activeTab, setActiveTab] = useState('recent');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);

  const accountRemarks = useAccountRemarks(entityType === 'account' ? entityId : null, page, limit);
  const dealRemarks = useDealRemarks(entityType === 'deal' ? entityId : null, page, limit);
  const remarksState = entityType === 'deal' ? dealRemarks : accountRemarks;

  React.useEffect(() => {
    if (refreshKey > 0) remarksState.reload();
  }, [refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const systemItems = systemActivities.filter((a) => a.tab === 'system' || a.tab === 'mail');

  const handleCompleteReminder = async (remId) => {
    await reminderApi.complete(remId);
    await remarksState.reload();
    onReminderCompleted?.();
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 h-full min-h-0">
      <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-gray-100 shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab('recent')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'recent'
              ? 'bg-[#31747d] text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <MessageSquare size={13} />
          <span>Recent Updates ({remarksState.total})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('system')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'system'
              ? 'bg-[#31747d] text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <History size={13} />
          <span>System History ({systemItems.length})</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto pr-1">
        {activeTab === 'recent' ? (
          <RecentUpdates
            items={remarksState.items}
            total={remarksState.total}
            page={remarksState.page}
            totalPages={remarksState.totalPages}
            loading={remarksState.loading}
            error={remarksState.error}
            showingAll={limit > initialLimit}
            onViewAll={() => {
              setPage(1);
              setLimit(25);
            }}
            onPageChange={setPage}
            onCompleteReminder={handleCompleteReminder}
          />
        ) : (
          <SystemHistory entityType={entityType} entityId={entityId} items={systemItems} />
        )}
      </div>
    </div>
  );
};

export default ActivityTimeline;
