import React from 'react';
import { Bell, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

const STATUS_STYLE = {
  Overdue: 'bg-red-50 text-red-700 border-red-200',
  'Due Today': 'bg-amber-50 text-amber-700 border-amber-200',
  Upcoming: 'bg-[#E9F0F0] text-[#31747d] border-[#31747d]/25',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200'
};

export const UpcomingRemindersPanel = ({
  reminders = [],
  tasksSummary,
  basePath = '/admin/crm',
  onNavigate
}) => {
  const totalCount =
    (tasksSummary?.overdue ?? 0) +
    (tasksSummary?.dueToday ?? 0) +
    (tasksSummary?.upcoming ?? 0);

  return (
    <section className="rounded-2xl border border-[#31747d]/20 bg-[#F0F7F7] shadow-xs p-3 flex flex-col justify-between gap-2">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-[#31747d] text-white flex items-center justify-center shrink-0">
              <Bell size={14} />
            </span>
            <div>
              <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#31747d]">
                Upcoming Reminders
              </h2>
              <p className="text-[11px] text-gray-600">{totalCount} Reminders</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate?.(`${basePath}/deals/my`)}
            className="text-[12px] font-semibold text-[#31747d] hover:underline cursor-pointer"
          >
            View All →
          </button>
        </div>

        {reminders.length === 0 ? (
          <div className="bg-white/90 border border-gray-100 rounded-xl p-3 text-center text-xs text-gray-500">
            No pending reminders.
          </div>
        ) : (
          <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
            {reminders.map((rem) => {
              const targetPath = `${basePath}/${
                rem.entityType === 'deal' ? 'deals' : 'accounts'
              }/${rem.entityId}`;
              return (
                <button
                  key={rem.id}
                  type="button"
                  onClick={() => onNavigate?.(targetPath)}
                  className="w-full bg-white border border-gray-100 hover:border-[#31747d]/40 rounded-xl px-2.5 py-1.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-full bg-[#E9F0F0] text-[#31747d] flex items-center justify-center shrink-0">
                      <Bell size={13} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-gray-900 truncate">{rem.title}</p>
                      <p className="text-[11px] text-gray-500 truncate">
                        Follow-up:{' '}
                        {new Date(rem.remindAt).toLocaleString([], {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={clsx(
                        'px-2 py-0.5 rounded-full text-[11px] font-medium border',
                        STATUS_STYLE[rem.status] || STATUS_STYLE.Upcoming
                      )}
                    >
                      {rem.status}
                    </span>
                    <ChevronRight size={14} className="text-gray-400" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default UpcomingRemindersPanel;
