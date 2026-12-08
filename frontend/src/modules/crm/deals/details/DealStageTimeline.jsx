import React, { useMemo } from 'react';
import StagePipelineTracker from '../../shared/components/StagePipelineTracker';
import { TIMELINE_STAGES } from '../../shared/constants/crmOptions';
import { getDynamicPipelineStages } from '../../shared/utils/pipelineStagesHelper';

export const DealStageTimeline = ({
  deal,
  currentStage = 'new',
  updating = false,
  onSelectStage
}) => {
  const currentStatus = deal?.status || deal?.stage || currentStage;
  const stages = useMemo(
    () =>
      getDynamicPipelineStages(
        TIMELINE_STAGES,
        currentStatus,
        deal?.statusHistory || deal?.history || []
      ),
    [currentStatus, deal?.statusHistory, deal?.history]
  );

  return (
    <StagePipelineTracker
      title="Deal Stage Pipeline"
      stages={stages}
      currentStatus={currentStatus}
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
