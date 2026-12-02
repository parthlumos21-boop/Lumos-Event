import React from 'react';
import StagePipelineTracker from '../../shared/components/StagePipelineTracker';
import { TIMELINE_STAGES } from '../../shared/constants/crmOptions';

export const DealStageTimeline = ({
  deal,
  currentStage = 'new',
  updating = false,
  onSelectStage
}) => {
  return (
    <StagePipelineTracker
      title="Deal Stage Pipeline"
      stages={TIMELINE_STAGES}
      currentStatus={deal?.status || deal?.stage || currentStage}
      createdByName={deal?.createdByName}
      ownerName={deal?.dealOwner}
      createdAt={deal?.createdAt}
      updatedAt={deal?.updatedAt}
      updating={updating}
      onSelectStage={onSelectStage}
    />
  );
};

export default DealStageTimeline;
