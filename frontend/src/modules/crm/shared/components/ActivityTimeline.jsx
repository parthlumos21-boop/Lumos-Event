import React, { useState } from 'react';
import { MessageSquare, History, Bell, CheckCircle2 } from 'lucide-react';
import { formatCRMDate } from '../constants/crmOptions';

export const ActivityTimeline = ({
  activities = [],
  reminders = [],
  onCompleteReminder
}) => {
  const [activeTab, setActiveTab] = useState('recent');

  const recentItems = activities.filter((a) =>
    ['general', 'feedback', 'follow-up', 'mail'].includes(a.tab)
  );
  const systemItems = activities.filter((a) => a.tab === 'system');

  const displayed = activeTab === 'recent' ? recentItems : systemItems;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('recent')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'recent'
                ? 'bg-[#31747d] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <MessageSquare size={13} />
            <span>Recent Updates ({recentItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('system')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'system'
                ? 'bg-[#31747d] text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <History size={13} />
            <span>System Updates ({systemItems.length})</span>
          </button>
        </div>
      </div>

      {activeTab === 'reminders' ? null : displayed.length === 0 ? (
        <p className="text-xs text-gray-400 italic py-4 text-center">
          No {activeTab === 'recent' ? 'recent updates' : 'system updates'} recorded yet.
        </p>
      ) : (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {displayed.map((act) => (
            <div
              key={act._id}
              className="p-3 rounded-xl border border-gray-100 bg-gray-50/70 space-y-1"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[#31747d]/10 text-[#31747d] text-[10px] font-bold uppercase">
                    {act.tab}
                  </span>
                  <span className="text-xs font-bold text-gray-900">{act.title}</span>
                </div>
                <span className="text-[10.5px] text-gray-400 font-mono">
                  {formatCRMDate(act.createdAt)}
                </span>
              </div>
              {act.notes && (
                <p className="text-xs text-gray-600 whitespace-pre-line">{act.notes}</p>
              )}
              {act.followUpDate && (
                <p className="text-[11px] text-[#31747d] font-medium">
                  Follow-up: {formatCRMDate(act.followUpDate)} • {act.followUpStatus}
                  {act.assignedTo ? ` • Assigned: ${act.assignedTo}` : ''}
                </p>
              )}
              <p className="text-[10.5px] text-gray-400">
                By: <strong className="text-gray-600">{act.createdByName || 'Staff'}</strong>{' '}
                {act.createdByEmail ? `(${act.createdByEmail})` : ''}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Upcoming Reminders Strip */}
      {reminders.length > 0 && (
        <div className="pt-3 border-t border-gray-100 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-800">
            <Bell size={13} className="text-[#31747d]" />
            <span>Reminders ({reminders.length})</span>
          </div>
          <div className="space-y-1.5">
            {reminders.map((rem) => (
              <div
                key={rem._id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs"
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
                        rem.status === 'Completed' ? 'text-emerald-600 font-semibold' : 'text-amber-600 font-semibold'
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
    </div>
  );
};

export default ActivityTimeline;
