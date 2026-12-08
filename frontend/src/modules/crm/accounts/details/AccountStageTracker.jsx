import React, { useMemo } from 'react';
import StagePipelineTracker from '../../shared/components/StagePipelineTracker';
import { ACCOUNT_TIMELINE_STAGES } from '../../shared/constants/crmOptions';
import { getDynamicPipelineStages } from '../../shared/utils/pipelineStagesHelper';

export const AccountStageTracker = ({ account, updating = false, onSelectStage }) => {
  if (!account) return null;

  const currentStatus = account.status || account.stage || 'new';
  const stages = useMemo(
    () =>
      getDynamicPipelineStages(
        ACCOUNT_TIMELINE_STAGES,
        currentStatus,
        account.statusHistory || account.history || []
      ),
    [currentStatus, account.statusHistory, account.history]
  );

  return (
    <StagePipelineTracker
      title="Account Summary & Stage Pipeline"
      stages={stages}
      currentStatus={currentStatus}
      createdByName={account.createdByName}
      ownerName={account.accountOwner}
      createdAt={account.createdAt}
      updatedAt={account.updatedAt}
      updating={updating}
      onSelectStage={onSelectStage}
    />
  );
};

export default AccountStageTracker;
