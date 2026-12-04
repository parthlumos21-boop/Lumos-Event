import React from 'react';
import { Bell, CheckCircle2, ChevronLeft, ChevronRight, Clock, MessageCircle } from 'lucide-react';
import { formatRemarkCategory, formatRemarkTimestamp } from '../utils/remarkFormatting';
import { formatCRMDate } from '../../../modules/crm/shared/constants/crmOptions';

export const RecentUpdates = ({
  items = [],
  total = 0,
  page = 1,
  totalPages = 1,
  loading = false,
  error = '',
  showingAll = false,
  onViewAll,
  onPageChange,
  onCompleteReminder
}) => {
  if (loading) {
    return <p className="text-xs text-gray-400 py-6 text-center">Loading recent updates...</p>;
  }

  if (error) {
    return <p className="text-xs text-rose-600 py-4 text-center">{error}</p>;
  }

  if (items.length === 0) {
    return (
      <p className="text-xs text-gray-400 italic py-6 text-center">
        No remarks or updates recorded yet.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
        {items.map((item) => (
          <div
            key={item.id}
            className="p-3 rounded-xl border border-gray-100 bg-gray-50/70 flex items-start gap-2.5"
          >
            <div className="w-7 h-7 rounded-full bg-[#31747d]/10 text-[#31747d] flex items-center justify-center shrink-0 mt-0.5">
              <MessageCircle size={14} />
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-gray-900">
                    {item.creatorName || 'Staff'}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#31747d]/10 text-[#31747d] text-[10px] font-bold uppercase">
                    {formatRemarkCategory(item.category)}
                  </span>
                </div>
                <span className="text-[10.5px] text-gray-400 font-mono">
                  {formatRemarkTimestamp(item.createdAt)}
                </span>
              </div>

              <p className="text-xs text-gray-700 whitespace-pre-line">{item.content}</p>

              {item.category === 'call-log' && item.startTime && item.endTime && (
                <p className="text-[11px] text-[#31747d] font-medium inline-flex items-center gap-1">
                  <Clock size={12} />
                  <span>
                    {item.startTime} – {item.endTime}
                    {item.callDurationMinutes ? ` (${item.callDurationMinutes} mins)` : ''}
                  </span>
                </p>
              )}

              {item.reminder && (
                <div className="pt-1.5 mt-1 border-t border-gray-200/70 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#31747d] font-medium inline-flex items-center gap-1">
                    <Bell size={12} />
                    <span>
                      {item.reminder.reminderAction} ({item.reminder.reminderPriority}) •{' '}
                      {formatCRMDate(item.reminder.reminderDate)} at {item.reminder.reminderTime}
                      {item.reminder.assignedUserName ? ` • ${item.reminder.assignedUserName}` : ''}
                    </span>
                  </span>
                  {item.reminder.isCompleted ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                      Completed
                    </span>
                  ) : (
                    onCompleteReminder && (
                      <button
                        type="button"
                        onClick={() => onCompleteReminder(item.reminder.id)}
                        className="px-2 py-0.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 size={11} />
                        <span>Complete</span>
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {!showingAll && total > items.length && onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="w-full py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-[#31747d] transition-colors cursor-pointer"
        >
          View All Updates ({total})
        </button>
      )}

      {showingAll && totalPages > 1 && (
        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
          <span>
            {total} total • Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
              className="p-1 rounded border border-gray-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft size={13} />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange?.(page + 1)}
              className="p-1 rounded border border-gray-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecentUpdates;
