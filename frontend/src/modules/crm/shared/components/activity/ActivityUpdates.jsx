import React, { useState, useMemo } from 'react';
import { Activity, Bell, CheckCircle2, Loader2, AlertCircle, RotateCw } from 'lucide-react';
import ActivityTabs from './ActivityTabs';
import ActivityItem from './ActivityItem';
import { splitActivitiesByTab } from './activityHelpers';
import './activityUpdates.css';

export const ActivityUpdates = ({
  moduleType = 'account',
  recordId,
  activities = [],
  recentUpdates: recentProp,
  systemUpdates: systemProp,
  reminders = [],
  loading = false,
  error = '',
  onRetry,
  onCompleteReminder
}) => {
  const [activeTab, setActiveTab] = useState('recent');

  const { recent, system } = useMemo(() => {
    if (Array.isArray(recentProp) || Array.isArray(systemProp)) {
      return {
        recent: recentProp || [],
        system: systemProp || []
      };
    }
    return splitActivitiesByTab(activities);
  }, [activities, recentProp, systemProp]);

  const items = activeTab === 'recent' ? recent : system;
  const emptyText =
    activeTab === 'recent'
      ? 'No recent updates available.'
      : 'No system updates available.';

  return (
    <section
      className="activity-updates-card"
      data-module-type={moduleType}
      data-record-id={recordId || ''}
    >
      <div className="activity-updates-header">
        <div className="activity-updates-heading">
          <div className="w-7 h-7 rounded-lg bg-[#31747d]/10 text-[#31747d] flex items-center justify-center shrink-0">
            <Activity size={14} />
          </div>
          <span>Activity & Updates</span>
        </div>

        <ActivityTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          recentCount={recent.length}
          systemCount={system.length}
        />
      </div>

      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-gray-400">
          <Loader2 size={14} className="animate-spin text-[#31747d]" />
          <span>Loading updates...</span>
        </div>
      ) : error ? (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-600 flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <AlertCircle size={14} />
            <span>{error}</span>
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-2.5 py-1 rounded-lg bg-white border border-red-200 font-semibold hover:bg-red-100 flex items-center gap-1 cursor-pointer"
            >
              <RotateCw size={12} />
              <span>Retry</span>
            </button>
          )}
        </div>
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-xs text-gray-400 italic">{emptyText}</p>
      ) : (
        <div className="activity-list" role="tabpanel">
          {items.map((item) => (
            <ActivityItem
              key={item._id || `${item.createdAt}-${item.title}`}
              item={item}
              isSystem={activeTab === 'system'}
            />
          ))}
        </div>
      )}

      {/* Reminders Strip */}
      {reminders.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
            <Bell size={13} className="text-[#31747d]" />
            <span>Reminders ({reminders.length})</span>
          </div>
          <div className="space-y-1.5">
            {reminders.map((rem) => (
              <div
                key={rem._id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50/60 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800 truncate">{rem.title}</p>
                  <p className="text-[10.5px] text-gray-500">
                    {new Date(rem.remindAt).toLocaleString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}{' '}
                    • {rem.assignedToName} •{' '}
                    <span
                      className={
                        rem.status === 'Completed'
                          ? 'text-emerald-600 font-semibold'
                          : 'text-amber-600 font-semibold'
                      }
                    >
                      {rem.status}
                    </span>
                  </p>
                </div>
                {rem.status === 'Pending' && onCompleteReminder && (
                  <button
                    type="button"
                    onClick={() => onCompleteReminder(rem._id)}
                    className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <CheckCircle2 size={12} />
                    <span>Done</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default ActivityUpdates;
