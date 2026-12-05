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
    <section className="bg-white border border-[#E1E7EF] rounded-[10px] p-3.5">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#8491A5]">
          {title}
        </h3>
        {updating && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#32838C]">
            <Loader2 size={12} className="animate-spin" />
            <span>Updating...</span>
          </span>
        )}
      </div>

      <div className="overflow-x-auto pb-0.5">
        <div className="flex flex-nowrap items-stretch min-w-[640px]">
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
                  className={`flex-1 min-w-[112px] text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
                    isCurrent
                      ? 'bg-[#32838C] text-white border-[#32838C]'
                      : isCompleted
                      ? 'bg-[#32838C]/5 text-[#172033] border-[#32838C]/30 hover:bg-[#32838C]/10'
                      : 'bg-[#F7F8FA] text-[#8491A5] border-[#E1E7EF] hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <span className="text-[12px] font-bold uppercase tracking-wide truncate">
                      {st.label}
                    </span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full text-[9px] font-bold flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-white text-[#32838C]'
                          : isCompleted
                          ? 'bg-[#32838C] text-white'
                          : 'bg-white text-[#8491A5] border border-[#E1E7EF]'
                      }`}
                    >
                      {isCompleted || isCurrent ? <Check size={9} /> : idx + 1}
                    </span>
                  </div>

                  <p className={`text-[11px] font-semibold leading-tight ${isCurrent ? 'text-white/90' : ''}`}>
                    {statusLabel}
                  </p>
                  {updatedBy && (
                    <p
                      className={`text-[10px] truncate mt-0.5 leading-tight ${
                        isCurrent ? 'text-white/80' : 'text-[#8491A5]'
                      }`}
                    >
                      By: {updatedBy}
                    </p>
                  )}
                  {timestamp && timestamp !== 'Not Available' && (
                    <p
                      className={`text-[9.5px] truncate leading-tight ${
                        isCurrent ? 'text-white/75' : 'text-[#8491A5]'
                      }`}
                    >
                      {timestamp}
                    </p>
                  )}
                </button>

                {idx < stages.length - 1 && (
                  <div className="flex items-center px-1 shrink-0">
                    <div
                      className={`w-3 h-[2px] rounded-full ${
                        idx < resolvedIdx ? 'bg-[#32838C]' : 'bg-[#E1E7EF]'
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
