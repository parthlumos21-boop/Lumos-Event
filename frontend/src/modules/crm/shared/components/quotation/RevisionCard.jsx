import React from 'react';
import { formatCRMDate, formatCurrencyINR } from '../../constants/crmOptions';

export const RevisionCard = ({
  revision,
  projectName,
  isSelected = false,
  isCurrent = false,
  onSelect
}) => {
  const revNo = Number(revision.revisionNo ?? 0);
  const revCode = revision.revisionCode || `R${revNo}`;
  const revType = isCurrent ? 'Current' : revNo === 0 ? 'Original' : 'Revised';

  return (
    <button
      type="button"
      onClick={() => onSelect?.(revision)}
      className={`w-[230px] sm:w-[245px] shrink-0 text-left rounded-xl border p-3 transition-colors cursor-pointer ${
        isSelected
          ? 'bg-[#F3FAFB] border-[#32838C] ring-1 ring-[#32838C]/30'
          : 'bg-white border-[#E1E7EF] hover:border-[#32838C]/60 hover:bg-[#F5F7FA]/60'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#202938] truncate">
          {revCode} - {revType}
        </span>
        <span className="text-xs font-bold font-mono text-[#32838C] shrink-0">
          {formatCurrencyINR(revision.totalAmount ?? revision.amount ?? 0)}
        </span>
      </div>
      <div className="text-[11.5px] font-medium text-[#202938] truncate mt-1.5">
        {revision.projectName || projectName || '-'}
      </div>
      <div className="text-[11px] text-[#70798B] mt-0.5">
        {formatCRMDate(revision.createdAt)}
      </div>
      <div className="text-[11px] text-[#70798B] truncate mt-0.5">
        Created by {revision.createdByName || revision.ownerName || 'Staff'}
      </div>
    </button>
  );
};

export default RevisionCard;
