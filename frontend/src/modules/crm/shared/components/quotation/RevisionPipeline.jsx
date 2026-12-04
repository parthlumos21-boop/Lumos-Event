import React from 'react';
import RevisionCard from './RevisionCard';

export const RevisionPipeline = ({
  revisions = [],
  draftCode = null,
  draftProjectName = '',
  draftAmount = 0,
  draftAuthor = 'You',
  selectedRevisionId = 'current',
  onSelectRevision,
  onSelectCurrent
}) => {
  const hasAny = revisions.length > 0 || Boolean(draftCode);
  if (!hasAny) return null;

  return (
    <div className="bg-white border border-[#E1E7EF] rounded-xl p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#202938]">
          Revision History
        </span>
        {selectedRevisionId !== 'current' && (
          <span className="text-[11px] font-semibold text-[#32838C] bg-[#F3FAFB] border border-[#32838C]/30 px-2 py-0.5 rounded-md">
            Viewing historical revision:{' '}
            {revisions.find((r) => r.id === selectedRevisionId)?.revisionCode || ''}
          </span>
        )}
      </div>

      <div className="flex flex-nowrap items-center overflow-x-auto pb-1.5">
        {revisions.map((rev, idx) => (
          <React.Fragment key={rev.id || rev.revisionCode}>
            {idx > 0 && <div className="w-5 sm:w-7 h-[2px] bg-[#E1E7EF] shrink-0" />}
            <RevisionCard
              revision={rev}
              projectName={draftProjectName}
              isSelected={selectedRevisionId === rev.id}
              isCurrent={!draftCode && idx === revisions.length - 1}
              onSelect={onSelectRevision}
            />
          </React.Fragment>
        ))}

        {draftCode && (
          <>
            {revisions.length > 0 && <div className="w-5 sm:w-7 h-[2px] bg-[#E1E7EF] shrink-0" />}
            <RevisionCard
              revision={{
                id: 'current',
                revisionCode: draftCode,
                revisionNo: Number(String(draftCode).replace(/\D/g, '') || 0),
                totalAmount: Number(draftAmount || 0),
                projectName: draftProjectName,
                createdAt: new Date().toISOString(),
                createdByName: draftAuthor
              }}
              projectName={draftProjectName}
              isSelected={selectedRevisionId === 'current'}
              isCurrent
              onSelect={() => onSelectCurrent?.()}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default RevisionPipeline;
