import React from 'react';
import { Check, Loader2 } from 'lucide-react';
import { formatDateTime } from '../utils/crmDisplayHelpers';

export const StagePipelineTracker = ({
  title = 'Stage Pipeline',
  stages = [],
  currentStatus = 'new',
  createdByName = '',
  ownerName = '',
  createdAt,
  updatedAt,
  updating = false,
  onSelectStage
}) => {
  const normalized = String(currentStatus || 'new').toLowerCase();
  const activeIdx = stages.findIndex((s) => s.key === normalized);
  const resolvedIdx = activeIdx >= 0 ? activeIdx : 0;

  return (
    <section className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
          {title}
        </h3>
        {updating && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#31747d]">
            <Loader2 size={13} className="animate-spin" />
            <span>Updating...</span>
          </span>
        )}
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="flex items-stretch min-w-[680px]">
          {stages.map((st, idx) => {
            const isCompleted = idx < resolvedIdx;
            const isCurrent = idx === resolvedIdx;
            const statusLabel = isCompleted ? 'Completed' : isCurrent ? 'Current' : 'Pending';
            const updatedBy = isCompleted
              ? createdByName || ownerName
              : isCurrent
              ? ownerName || createdByName
              : null;
            const timestamp = isCompleted
              ? formatDateTime(createdAt)
              : isCurrent
              ? formatDateTime(updatedAt)
              : null;

            return (
              <React.Fragment key={st.key}>
                <button
                  type="button"
                  disabled={updating}
                  onClick={() => onSelectStage?.(st.key)}
                  className={`flex-1 min-w-[120px] text-left p-3 rounded-xl border transition-all cursor-pointer disabled:opacity-60 ${
                    isCurrent
                      ? 'bg-[#31747d] text-white border-[#31747d] shadow-xs'
                      : isCompleted
                      ? 'bg-[#31747d]/5 text-gray-800 border-[#31747d]/30 hover:bg-[#31747d]/10'
                      : 'bg-gray-50 text-gray-400 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5 mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wide truncate">
                      {st.label}
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-white text-[#31747d]'
                          : isCompleted
                          ? 'bg-[#31747d] text-white'
                          : 'bg-white text-gray-400 border border-gray-200'
                      }`}
                    >
                      {isCompleted || isCurrent ? <Check size={10} /> : idx + 1}
                    </span>
                  </div>

                  <p className={`text-[10.5px] font-semibold ${isCurrent ? 'text-white/90' : ''}`}>
                    Status: {statusLabel}
                  </p>
                  {updatedBy && (
                    <p
                      className={`text-[10px] truncate mt-0.5 ${
                        isCurrent ? 'text-white/80' : 'text-gray-500'
                      }`}
                    >
                      By: {updatedBy}
                    </p>
                  )}
                  {timestamp && timestamp !== 'Not Available' && (
                    <p
                      className={`text-[9.5px] truncate ${
                        isCurrent ? 'text-white/75' : 'text-gray-400'
                      }`}
                    >
                      {timestamp}
                    </p>
                  )}
                </button>

                {idx < stages.length - 1 && (
                  <div className="flex items-center px-1 shrink-0">
                    <div
                      className={`w-4 h-[2px] rounded-full ${
                        idx < resolvedIdx ? 'bg-[#31747d]' : 'bg-gray-200'
                      }`}
                    />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StagePipelineTracker;
